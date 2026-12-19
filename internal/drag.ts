// Dragging with a mouse, a finger or a pen, along one axis.

/** How far the pointer moves before a press becomes a drag */
const START = 6;
/** The end of the drag that its speed is read from, in ms */
const RECENT = 90;
/** A sideways touch this near the window's side belongs to the phone's own back swipe */
const EDGE = 24;
/** A touch can send its click late. After this it is a new one. */
const CLICK_AFTER = 400;

// A press belongs to the innermost thing that can be dragged along an axis: a Switch inside a page that slides keeps its own
const claims = new WeakMap<Event, string>();

/**
 * Whether a sideways swipe that starts on `target` belongs to something inside `root`: a field, a slider, a player, a strip
 * that scrolls, a part that takes sideways touches itself (a map, a drawing, a carousel), or a Modal over the page
 */
export function ownsSwipe(target: EventTarget | null, root: Element): boolean {
  for (let el = target instanceof Element ? target : null; el && el !== root; el = el.parentElement) {
    if (el.matches('input, textarea, select, video, audio, [role="slider"], [aria-modal="true"]') || (el as HTMLElement).isContentEditable) return true;
    const { overflowX, overflowY, position, touchAction } = getComputedStyle(el);
    if (position === 'fixed') return true;
    if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(overflowX)) return true;
    // A box that scrolls up and down says `pan-y` only to let the swipe through
    if (/none|pan-y|^pinch/.test(touchAction) && !/pan-x/.test(touchAction) && !(/pan-y/.test(touchAction) && /auto|scroll/.test(overflowY))) return true;
  }
  return false;
}

interface DragOptions {
  axis: 'x' | 'y';
  /** A small control has no swipe to mix up with the phone's, so it can be dragged at the window's side too */
  atEdge?: boolean;
  /** Return false to leave this press alone */
  canStart?: (e: PointerEvent) => boolean;
  onStart?: () => void;
  /** `delta` is in px from where the drag took hold, `velocity` in px per second, `at` is the pointer's place in the window */
  onMove: (delta: number, velocity: number, at: number) => void;
  /** `cancelled`: the browser took the pointer, to scroll for example, so nothing should change */
  onEnd: (delta: number, velocity: number, cancelled: boolean) => void;
}

/** Returns a function that stops listening. The element needs a `touch-action` that leaves this axis to the page's code. */
export function drag(el: HTMLElement, { axis, atEdge = false, canStart, onStart, onMove, onEnd }: DragOptions): () => void {
  let stop: (() => void) | null = null;
  let allowClick: (() => void) | null = null;

  // The click that a browser sends when the drag ends. One from a key or a screen reader has no detail, and passes.
  const stopClick = () => {
    const onClick = (e: MouseEvent) => {
      if (e.detail === 0 || !el.contains(e.target as Node)) return;
      e.preventDefault();
      e.stopPropagation();
      allowClick?.();
    };
    const timer = setTimeout(() => allowClick?.(), CLICK_AFTER);
    window.addEventListener('click', onClick, { capture: true });
    allowClick = () => {
      clearTimeout(timer);
      window.removeEventListener('click', onClick, { capture: true });
      allowClick = null;
    };
  };

  const onDown = (down: PointerEvent) => {
    allowClick?.();
    if (stop || down.button !== 0 || canStart?.(down) === false) return;
    if (!atEdge && axis === 'x' && down.pointerType === 'touch') {
      if (down.clientX < EDGE || down.clientX > window.innerWidth - EDGE) return;
      // Zoomed in, a finger looks around
      if ((window.visualViewport?.scale ?? 1) > 1.01) return;
    }
    const claimed = claims.get(down) ?? '';
    if (claimed.includes(axis)) return;
    claims.set(down, claimed + axis);
    const along = (e: PointerEvent) => (axis === 'x' ? e.clientX : e.clientY);
    const across = (e: PointerEvent) => (axis === 'x' ? e.clientY : e.clientX);
    let origin = 0;
    let dragging = false;
    let recent: [time: number, at: number][] = [[down.timeStamp, along(down)]];

    const velocityAt = (time: number) => {
      const first = recent.find(([t]) => time - t <= RECENT);
      const last = recent[recent.length - 1];
      return first ? (last[1] - first[1]) / (Math.max(16, time - first[0]) / 1000) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== down.pointerId) return;
      // The button went up where the page could not see it
      if (e.pointerType === 'mouse' && e.buttons === 0) {
        taken(e);
        return;
      }
      if (!dragging) {
        const far = Math.abs(along(e) - along(down));
        const off = Math.abs(across(e) - across(down));
        if (Math.hypot(far, off) < START) return;
        // Going the other way: the person is scrolling or selecting
        if (off > far) {
          stop?.();
          return;
        }
        dragging = true;
        origin = along(e);
        recent.push([e.timeStamp, origin]);
        onStart?.();
        return;
      }
      recent = [...recent.filter(([t]) => e.timeStamp - t <= RECENT), [e.timeStamp, along(e)]];
      onMove(along(e) - origin, velocityAt(e.timeStamp), along(e));
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId !== down.pointerId) return;
      stop?.();
      if (!dragging) return;
      const cancelled = e.type === 'pointercancel';
      if (!cancelled) stopClick();
      onEnd(recent[recent.length - 1][1] - origin, cancelled ? 0 : velocityAt(e.timeStamp), cancelled);
    };
    // Something around the element is being dragged by the browser. Safari then sends no pointercancel.
    const taken = (e: Event) => {
      if (e.defaultPrevented) return;
      stop?.();
      if (dragging) onEnd(recent[recent.length - 1][1] - origin, 0, true);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    window.addEventListener('dragstart', taken);
    stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      window.removeEventListener('dragstart', taken);
      stop = null;
    };
  };

  el.addEventListener('pointerdown', onDown);
  return () => {
    el.removeEventListener('pointerdown', onDown);
    stop?.();
    allowClick?.();
  };
}
