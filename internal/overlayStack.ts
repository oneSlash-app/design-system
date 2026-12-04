// One stack for the overlays that cover the page (Modal, Drawer), kept out of the public API.
// The newest open overlay is on top: only it acts on Escape, Tab and a scrim click, so a Modal
// opened from a Drawer closes alone. Nothing here touches the document until an effect calls it.

type Overlay = { id: string; panel?: { contains(node: unknown): boolean } | null };

const stack: Overlay[] = [];

// Puts an overlay on top. Pass its panel so a Popover can tell whether it sits in the top overlay.
export function pushOverlay(id: string, panel?: Overlay['panel']): void {
  popOverlay(id);
  stack.push({ id, panel });
}

// Takes an overlay off the stack wherever it is, so one below can close first
export function popOverlay(id: string): void {
  const index = stack.findIndex((o) => o.id === id);
  if (index >= 0) stack.splice(index, 1);
}

export function isTopOverlay(id: string): boolean {
  return stack.length > 0 && stack[stack.length - 1].id === id;
}

// True when no overlay is open or the top one holds `node`; false when a newer overlay covers it
export function isInTopOverlay(node: unknown): boolean {
  const top = stack[stack.length - 1];
  return !top?.panel || top.panel.contains(node);
}

// True when an overlay is open and the top one holds `node`
export function isInOpenOverlay(node: unknown): boolean {
  const top = stack[stack.length - 1];
  return !!top?.panel?.contains(node);
}

// Every overlay hears the same keydown on window. A browser runs React's update between two
// listeners, so the top overlay may already be gone when the next one asks: the first to claim
// an event acts on it, and the others leave it.
const claimed = new WeakSet<object>();
export function claimEvent(event: object): boolean {
  if (claimed.has(event)) return false;
  claimed.add(event);
  return true;
}

// Counted, so stacked overlays lock the page once and give the page its own overflow back once
let locks = 0;
let savedOverflow = '';

export function lockScroll(): void {
  if (locks++ === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
}

export function unlockScroll(): void {
  if (locks === 0) return;
  if (--locks === 0) document.body.style.overflow = savedOverflow;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], audio[controls], [tabindex]:not([tabindex="-1"])';

// For the first focus and the Tab trap: the same, minus a hidden input, which matches but cannot take focus
export const PICKABLE = FOCUSABLE.replace('input:not([disabled])', 'input:not([disabled]):not([type="hidden"])');

type Focusable = { focus(): void };

// Keeps Tab and Shift+Tab inside the panel: from the last element to the first and back.
// With nothing to focus, Tab does nothing.
export function trapTab(
  panel: { querySelectorAll(selector: string): ArrayLike<Focusable> | Iterable<Focusable> },
  event: { shiftKey: boolean; preventDefault(): void },
): void {
  const focusable = Array.from(panel.querySelectorAll(PICKABLE));
  if (focusable.length === 0) {
    event.preventDefault();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active: unknown = document.activeElement;
  if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}
