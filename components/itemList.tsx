'use client';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GripVertical } from 'lucide-react';
import Icon from './icon';
import type { IconComponent } from './iconSlot';
import Navigation from './navigation';
import MenuItem from './menuItem';
import IconButton from './iconButton';
import { nextIndex } from '../internal/menu';
import { ITEM_DRAG_TYPE } from '../internal/reorder';
import { FACE, GRIP, REMEMBER, UNDER, useRowMotion } from '../internal/rowMotion';

// Outside the JSX: TypeScript turns a computed key inside a JSX spread into code that does not parse
const gripMark = { [GRIP]: '' };
const underMark = { [UNDER]: '' };
const faceMark = { [FACE]: '' };

export { moveItem } from '../internal/reorder';

// useLayoutEffect warns during server rendering on React 18
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

type MenuItemTag = NonNullable<React.ComponentProps<typeof MenuItem>['tag']>;

interface ItemListItem {
  id: string;
  label: string;
  secondLabel?: string;
  /** Makes the row a link. A click, Enter or Space follows it; a keyboard move only calls `onSelect`. */
  href?: string;
  tag?: MenuItemTag;
  userHandle?: string;
  userImgUrl?: string;
}

/** The words a reorder speaks and names its handle with. Give the ones your app words differently, in its language. */
export type ReorderLabels = {
  /** The handle's name, for the row `label` */
  handle: (label: string) => string;
  lifted: (label: string) => string;
  moved: (label: string, place: number, total: number) => string;
  dropped: (label: string, place: number, total: number) => string;
  cancelled: (label: string) => string;
};

const defaultReorderLabels: ReorderLabels = {
  handle: (label) => `Reorder ${label}`,
  lifted: (label) => `${label} lifted. Use the arrow keys to move it.`,
  moved: (label, place, total) => `${label}, place ${place} of ${total}`,
  dropped: (label, place, total) => `${label} dropped at place ${place} of ${total}`,
  cancelled: (label) => `${label} put back`,
};

/** One action for every row, such as Archive: a small button at the row's end, and a swipe of the row */
export interface RowAction {
  /** The action's word, 'Archive'. With the row's label it names the button: 'Archive Budget review'. */
  label: string;
  /** An icon component, e.g. `Archive` from `lucide-react`, or an element. A component, or an element kept between renders, lets the rows skip renders that change nothing in them. */
  icon: IconComponent | React.ReactElement;
  /**
   * Called once with the row's id, on a press of the button or when a swipe is let go. Take the row out of `items` and it
   * leaves the way it was thrown. Leave it in and it goes back.
   */
  onAction: (id: string) => void;
}

interface ItemListProps {
  /** Prefix for the rows' ids: a row is `<id>-<item.id>`. */
  id: string;
  items: ItemListItem[];
  /** The open item. Its row is the list's one tab stop; with none, the first row is. */
  selectedId?: string;
  /**
   * `how` is 'keyboard' for a move with the arrows, Home, End or a letter: replace the address (`router.replace`), so Back
   * does not step through each row. It is 'pointer' when the row is activated, by a click, Enter or Space: a link row follows
   * its link then, so push (or let the link do it).
   */
  onSelect: (id: string, how: 'pointer' | 'keyboard') => void;
  'aria-label': string;
  /** Whether a move with the arrows, Home, End or a letter also opens the row. `'md'` (default) does so from 768px up; below it Enter or Space opens. */
  selectOnMove?: boolean | 'md';
  /**
   * Makes the rows movable, when there are two or more. Each gets a handle: Space or Enter lifts the row, Arrow Up and Down
   * move it, Space or Enter drops it and Escape puts it back. The handle can also be dragged, by mouse, touch or pen: the
   * others make room and the list scrolls near its edge. A row can be dragged by its body with a mouse. `toIndex` is the row's new place
   * in the list; reorder `items` with it (see `moveItem`). It is called on every step: once per arrow press, once per pointer
   * drop, and once more by Escape to put a moved row back. A consumer that saves should expect several calls for one keyboard move.
   */
  onReorder?: (id: string, toIndex: number) => void;
  /** Words for the handle and for what a screen reader hears, when the defaults are not in your app's language */
  reorderLabels?: Partial<ReorderLabels>;
  /**
   * Makes the rows draggable, each carrying its id, so a row can be dropped on a `MenuItem` with `onDropItem`. No handles
   * are shown and the list is not reordered. `onReorder` already does this, so it is only needed without it. Default false.
   */
  draggable?: boolean;
  /**
   * One action for every row. It draws a small button at the end of each row, and a swipe of the row to either side, by touch
   * or pen, does the same. When the button had focus and its row is gone, focus goes to the button of the row now in its place.
   */
  rowAction?: RowAction;
}

type Line = { id: string; after: boolean } | null;
type Lifted = { id: string; start: number } | null;

/** What a row needs from its list when an event comes in. The list keeps one such object and refills it on every render. */
interface RowCalls {
  /** The row's place in the list as it is now */
  index: (itemId: string) => number;
  lifted: (itemId: string) => boolean;
  lift: (item: ItemListItem, index: number) => void;
  drop: (item: ItemListItem, index: number) => void;
  onHandleKeyDown: (item: ItemListItem, index: number) => (e: React.KeyboardEvent<HTMLDivElement>) => void;
  onDragOver: (item: ItemListItem) => (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (index: number) => (e: React.DragEvent<HTMLDivElement>) => void;
  onKeyDown: (index: number) => (e: React.KeyboardEvent<HTMLDivElement>) => void;
  fromHandle: (e: React.DragEvent<HTMLElement>) => boolean;
  onSelect: (id: string, how: 'pointer' | 'keyboard') => void;
  press: (id: string) => void;
  onAction?: (id: string) => void;
  setLine: React.Dispatch<React.SetStateAction<Line>>;
  setLifted: React.Dispatch<React.SetStateAction<Lifted>>;
  setSaid: React.Dispatch<React.SetStateAction<string>>;
  latest: React.MutableRefObject<{ items: ItemListItem[]; words: ReorderLabels; lifted: Lifted }>;
  blurred: React.MutableRefObject<{ id: string; timer: ReturnType<typeof setTimeout> } | null>;
  dragId: React.MutableRefObject<string | null>;
  focusedId: React.MutableRefObject<string | null>;
  pressed: React.MutableRefObject<{ id: string; index: number; time: number } | null>;
}

interface RowProps {
  item: ItemListItem;
  rowId: string;
  rowRef: (el: HTMLElement | null) => void;
  selected: boolean;
  /** The list's one tab stop */
  stop: boolean;
  lifted: boolean;
  /** Where a dragged row would land on this one */
  line: 'before' | 'after' | null;
  reorder: boolean;
  draggable: boolean;
  actionLabel?: string;
  actionIcon?: RowAction['icon'];
  handleLabel?: string;
  calls: RowCalls;
}

const ITEM_KEYS = ['id', 'label', 'secondLabel', 'href', 'tag', 'userHandle', 'userImgUrl'] as const;

// A row renders again only when something it shows has changed. An item made anew with the same values counts as the same.
function sameRow(a: RowProps, b: RowProps) {
  for (const key of Object.keys(a) as (keyof RowProps)[]) {
    if (key === 'item') {
      if (a.item !== b.item && ITEM_KEYS.some((k) => a.item[k] !== b.item[k])) return false;
    } else if (a[key] !== b[key]) return false;
  }
  return true;
}

const Row = React.memo(function Row({ item, rowId, rowRef, selected, stop, lifted, line, reorder, draggable, actionLabel, actionIcon, handleLabel, calls }: RowProps) {
  const at = () => calls.index(item.id);
  const menuItem = (
    <MenuItem
      id={rowId}
      href={item.href}
      role="button"
      label={item.label}
      secondLabel={item.secondLabel}
      tag={item.tag}
      userHandle={item.userHandle}
      userImgUrl={item.userImgUrl}
      isSelected={selected}
      aria-current={selected ? (item.href ? 'page' : true) : undefined}
      tabIndex={stop ? 0 : -1}
    />
  );
  const action = actionIcon && (
    // The click bubbles up to the row, which would open it
    <div className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
      <IconButton
        id={`${rowId}-action`}
        color="iconOnly"
        state="enabled"
        size="small"
        icon={actionIcon}
        ariaLabel={`${actionLabel} ${item.label}`}
        onClick={() => {
          calls.pressed.current = { id: item.id, index: at(), time: Date.now() };
          calls.press(item.id);
          calls.onAction?.(item.id);
        }}
      />
    </div>
  );
  const parts = (
    <>
      {reorder || actionIcon ? <div className="min-w-0 flex-1">{menuItem}</div> : menuItem}
      {action}
      {reorder && (
        // The click bubbles up to the row, which would open it; Space and Enter on the handle are clicks too
        <div
          className="flex-shrink-0 touch-none"
          {...gripMark}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => calls.onHandleKeyDown(item, at())(e)}
          onBlur={(e) => {
            // Focus that goes to another element is the user leaving: drop now
            if (e.relatedTarget) return calls.lifted(item.id) ? calls.drop(item, at()) : undefined;
            clearTimeout(calls.blurred.current?.timer);
            const timer = setTimeout(() => {
              calls.blurred.current = null;
              const { items: now, words: w, lifted: l } = calls.latest.current;
              const place = now.findIndex((i) => i.id === item.id);
              if (place < 0 || l?.id !== item.id) return;
              calls.setLifted((l) => (l?.id === item.id ? null : l));
              calls.setSaid(w.dropped(item.label, place + 1, now.length));
            }, 0);
            calls.blurred.current = { id: item.id, timer };
          }}
        >
          <IconButton
            id={`${rowId}-reorder`}
            color="iconOnly"
            state={lifted ? 'selected' : 'enabled'}
            size="small"
            icon={GripVertical}
            ariaLabel={handleLabel}
            aria-pressed={lifted}
            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
              // Safari does not focus a button on a click, and the arrow keys go to the focused handle
              e.currentTarget.focus();
              if (calls.lifted(item.id)) calls.drop(item, at());
              else calls.lift(item, at());
            }}
          />
        </div>
      )}
    </>
  );
  return (
    <div
      ref={rowRef}
      className={actionIcon ? 'relative touch-pan-y touch-pinch-zoom' : reorder ? 'relative flex items-center gap-1' : undefined}
      draggable={reorder || draggable ? true : undefined}
      onDragStart={
        reorder || draggable
          ? (e) => {
              if (calls.fromHandle(e)) return e.preventDefault();
              calls.dragId.current = item.id;
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData(ITEM_DRAG_TYPE, item.id);
            }
          : undefined
      }
      onDragOver={reorder ? (e) => calls.onDragOver(item)(e) : undefined}
      onDragLeave={reorder ? (e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) calls.setLine((now) => (now?.id === item.id ? null : now)); } : undefined}
      onDrop={reorder ? (e) => calls.onDrop(at())(e) : undefined}
      onDragEnd={reorder ? () => { calls.dragId.current = null; calls.setLine(null); } : undefined}
      onKeyDown={(e) => calls.onKeyDown(at())(e)}
      onFocus={() => (calls.focusedId.current = item.id)}
      onBlur={(e) => {
        // Focus that moves to another element leaves the row; a row removed from the page keeps its mark
        if (e.relatedTarget) calls.focusedId.current = null;
      }}
      // Every activation is a click (Enter and Space too) and a link follows it, so it is never a 'keyboard' move
      onClick={() => calls.onSelect(item.id, 'pointer')}
    >
      {actionIcon ? (
        <>
          {/* What a swipe uncovers */}
          <div
            aria-hidden="true"
            {...underMark}
            className="pointer-events-none invisible absolute inset-0 flex items-center justify-between rounded-control bg-background-accent200 px-4 text-fg-primary"
          >
            <Icon icon={actionIcon} size="small" />
            <Icon icon={actionIcon} size="small" />
          </div>
          <div {...faceMark} className="relative flex items-center gap-1">{parts}</div>
        </>
      ) : parts}
      {reorder && line && (
        <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 h-0.5 bg-fg-primary ${line === 'after' ? 'bottom-0' : 'top-0'}`} />
      )}
    </div>
  );
}, sameRow);

const MOVE_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End'];

// A list of rows beside their detail, moved with the keyboard. The keys are handled on the rows
// only, so arrows typed in a field, or used to scroll the page, never move it.
export default function ItemList({ id, items, selectedId, onSelect, 'aria-label': ariaLabel, selectOnMove = 'md', onReorder, reorderLabels, draggable = false, rowAction }: ItemListProps) {
  const rowId = (itemId: string) => `${id}-${itemId}`;
  // A link row's id is on the content inside its <a>, which is what takes focus
  const rowEl = (itemId: string) => {
    const el = document.getElementById(rowId(itemId));
    return (el?.closest('a') as HTMLElement | null) ?? el;
  };
  const stop = items.some((item) => item.id === selectedId) ? selectedId : items[0]?.id;

  // When the open row is removed while it has focus, focus goes to the row now at its place, else the last
  const focusedId = useRef<string | null>(null);
  const prev = useRef({ items, selectedId });
  useIsomorphicLayoutEffect(() => {
    const { items: before, selectedId: was } = prev.current;
    prev.current = { items, selectedId };
    if (was == null || items.some((item) => item.id === was) || focusedId.current !== was) return;
    focusedId.current = null;
    const active = document.activeElement;
    if (active && active !== document.body) return;
    const at = before.findIndex((item) => item.id === was);
    const next = items[Math.min(at, items.length - 1)];
    if (next) rowEl(next.id)?.focus();
  });

  // Reorder: a lifted row (and the place it came from), what the live region says, the line where a drag would land
  const reorder = onReorder && items.length > 1 ? onReorder : undefined;
  // A label given as undefined keeps its default
  const words = { ...defaultReorderLabels };
  for (const key of Object.keys(reorderLabels ?? {}) as (keyof ReorderLabels)[]) {
    const given = reorderLabels?.[key];
    if (given) (words as Record<keyof ReorderLabels, unknown>)[key] = given;
  }
  const [lifted, setLifted] = useState<Lifted>(null);
  const [said, setSaid] = useState('');
  const [line, setLine] = useState<Line>(null);
  const dragId = useRef<string | null>(null);
  // A press on the handle drags the row with the pointer, not with the browser's own drag. It is told by the place, because
  // WebKit sends no pointerdown for the press after a drag of its own.
  const fromHandle = (e: React.DragEvent<HTMLElement>) => {
    const box = e.currentTarget.querySelector(`[${GRIP}]`)?.getBoundingClientRect();
    return !!box && e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
  };
  const { rowRef, press } = useRowMotion({ ids: items.map((item) => item.id), onMove: reorder, onAway: rowAction?.onAction });
  // The row whose button was pressed, to give focus on when the row goes
  const pressed = useRef<{ id: string; index: number; time: number } | null>(null);
  useIsomorphicLayoutEffect(() => {
    const was = pressed.current;
    if (!was || items.some((item) => item.id === was.id)) return;
    pressed.current = null;
    if (Date.now() - was.time > REMEMBER) return;
    if (document.activeElement && document.activeElement !== document.body) return;
    const next = items[Math.min(was.index, items.length - 1)];
    if (next) document.getElementById(`${rowId(next.id)}-action`)?.focus();
  });
  // A blur with nowhere to go, taken for the user leaving the handle unless a render follows at once (see below)
  const blurred = useRef<{ id: string; timer: ReturnType<typeof setTimeout> } | null>(null);
  const latest = useRef({ items, words, lifted });
  latest.current = { items, words, lifted };
  const handleEl = (itemId: string) => document.getElementById(`${rowId(itemId)}-reorder`);

  // A moved row's handle can lose focus while the browser moves it in the page, whenever the consumer applies the new
  // order: at once or later. That blur is followed by a render in the same task, so the render gives the focus back. A blur
  // with no render after it is the user leaving the handle, and drops the row (see onBlur).
  useIsomorphicLayoutEffect(() => {
    const was = blurred.current;
    if (!was) return;
    clearTimeout(was.timer);
    blurred.current = null;
    handleEl(was.id)?.focus();
  });
  useEffect(() => () => clearTimeout(blurred.current?.timer), []);

  const lift = (item: ItemListItem, index: number) => {
    setLifted({ id: item.id, start: index });
    setSaid(words.lifted(item.label));
  };
  const drop = (item: ItemListItem, index: number) => {
    setLifted(null);
    setSaid(words.dropped(item.label, index + 1, items.length));
  };

  const onHandleKeyDown = (item: ItemListItem, index: number) => (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (lifted?.id !== item.id || !reorder || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const to = e.key === 'ArrowUp' ? index - 1 : index + 1;
      if (to < 0 || to >= items.length) return;
      reorder(item.id, to);
      setSaid(words.moved(item.label, to + 1, items.length));
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (index !== lifted.start) reorder(item.id, lifted.start);
      setLifted(null);
      setSaid(words.cancelled(item.label));
    }
  };

  // Where a drop on this row would land: before it, or after it when the pointer is in its lower half
  const onDragOver = (item: ItemListItem) => (e: React.DragEvent<HTMLDivElement>) => {
    // Only a row of this list, as it is now: a file, a row of another list, or an id left behind by a row that was
    // dropped elsewhere and removed, shows no line and takes no drop
    if (!dragId.current || !Array.from(e.dataTransfer.types).includes(ITEM_DRAG_TYPE) || !items.some((i) => i.id === dragId.current)) return;
    if (dragId.current === item.id) return setLine(null);
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const box = e.currentTarget.getBoundingClientRect();
    const after = e.clientY > box.top + box.height / 2;
    setLine((now) => (now?.id === item.id && now.after === after ? now : { id: item.id, after }));
  };
  const onDrop = (index: number) => (e: React.DragEvent<HTMLDivElement>) => {
    const from = items.findIndex((item) => item.id === dragId.current);
    if (!reorder || from < 0 || !line) return;
    e.preventDefault();
    const slot = index + (line.after ? 1 : 0);
    const to = slot > from ? slot - 1 : slot;
    dragId.current = null;
    setLine(null);
    if (to !== from) reorder(items[from].id, to);
  };

  const onKeyDown = (index: number) => (e: React.KeyboardEvent<HTMLDivElement>) => {
    const row = rowEl(items[index].id);
    if (!row || e.target !== row || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === ' ') {
      // A link does not click itself on Space, so click it here. A button row's MenuItem clicks itself and calls
      // preventDefault first, so the defaultPrevented check above keeps it from clicking twice.
      e.preventDefault();
      row.click();
      return;
    }
    const count = items.length;
    const to =
      e.key === 'ArrowDown' ? Math.min(index + 1, count - 1)
      : e.key === 'ArrowUp' ? Math.max(index - 1, 0)
      : nextIndex({ key: e.key, current: index, count, labels: items.map((item) => item.label) });
    if (!MOVE_KEYS.includes(e.key) && to === index) return;
    e.preventDefault();
    if (to === index) return;
    rowEl(items[to].id)?.focus();
    const select = selectOnMove === 'md' ? window.matchMedia('(min-width: 768px)').matches : selectOnMove;
    if (select) onSelect(items[to].id, 'keyboard');
  };

  // What the rows call. One object for the life of the list, filled anew on every render, so a row reads the
  // latest state when an event comes in and still gets the same prop each time.
  const calls = useRef({} as RowCalls).current;
  Object.assign(calls, {
    index: (itemId: string) => latest.current.items.findIndex((i) => i.id === itemId),
    lifted: (itemId: string) => lifted?.id === itemId,
    lift, drop, onHandleKeyDown, onDragOver, onDrop, onKeyDown, fromHandle, onSelect, press,
    onAction: rowAction?.onAction,
    setLine, setLifted, setSaid, latest, blurred, dragId, focusedId, pressed,
  });

  return (
    <Navigation aria-label={ariaLabel}>
      {items.map((item) => (
        <Row
          key={item.id}
          item={item}
          rowId={rowId(item.id)}
          rowRef={rowRef(item.id)}
          selected={item.id === selectedId}
          stop={item.id === stop}
          lifted={lifted?.id === item.id}
          line={line?.id === item.id ? (line.after ? 'after' : 'before') : null}
          reorder={!!reorder}
          draggable={draggable}
          actionLabel={rowAction?.label}
          actionIcon={rowAction?.icon}
          handleLabel={reorder ? words.handle(item.label) : undefined}
          calls={calls}
        />
      ))}
      {reorder && (
        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {said}
        </div>
      )}
    </Navigation>
  );
}

export { ItemList };
