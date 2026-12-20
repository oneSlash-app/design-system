'use client';
import React, { useEffect, useState } from 'react';
import IconSlot, { type IconComponent, type IconSource } from './iconSlot';
import NextLink from 'next/link';
import UserImage from './userImage';
import Tag from './tag';
import { pressable } from '../internal/press';
import { focusRing, stateTransition } from './sharedStyles';
import { ITEM_DRAG_TYPE } from '../internal/reorder';


interface MenuItemProps {
  /** Renders the row as a link. The link has no `role`, so a navigable Menu's arrow keys skip it: use `onClick` items there. Ignored while `disabled`. */
  href?: string;
  iconName?: string;
  /**
   * Wins over `iconName`. An icon component (`Pencil` from `lucide-react`) is sized and colored like a named
   * icon, and only that icon is bundled. Any other node (e.g. a brand logo) is drawn as given.
   */
  icon?: React.ReactNode | IconComponent;
  userHandle?: string;
  userImgUrl?: string;
  label: string;
  secondLabel?: string;
  isSelected?: boolean;
  /**
   * Runs once when the row is chosen, by a click, Enter or Space. With `href` it goes on the `<a>`, so Enter on
   * the focused link runs it too (Space does not press a link), `event.currentTarget` is the `<a>`, and
   * `event.preventDefault()` stops the navigation. A press in `rightAction` does not run it. Not called while `disabled`.
   */
  onClick?: any;
  className?: string;
  size?: 'tiny' | 'small' | 'medium';
  tag?: {
    label: React.ReactNode;
    iconName?: string;
    color?: 'default' | 'success' | 'warning' | 'error' | 'info';
    variant?: 'contained' | 'textOnly' | 'dot';
  };
  iconRight?: IconSource;
  rightAction?: React.ReactNode;
  /** ARIA role; Select passes 'option'. Defaults to 'menuitem'. Pass 'menuitemradio' for one current choice among several: `isSelected` then sets `aria-checked`. */
  role?: string;
  id?: string;
  /** Keyboard highlight used by Select's listbox */
  isActive?: boolean;
  /**
   * Only with `role="option"`: wins over the `aria-selected` computed from `isSelected`. In a suggestion
   * list (mentions, commands) pass `aria-selected={isActive}` so it follows the highlighted row.
   */
  'aria-selected'?: boolean;
  /** Select keeps focus on its trigger and passes -1. On a link it goes on the `<a>`, and only when given. */
  tabIndex?: number;
  /** `danger` gives the label and the left icon the error text color, for Delete and the like. `isSelected` wins over it. */
  color?: 'default' | 'danger';
  /** Marks the current page in a side nav so a screen reader announces it. On a link it goes on the `<a>`, otherwise on the row. */
  'aria-current'?: 'page' | boolean;
  /** The row's name when the label and tag alone do not say it, e.g. a count: 'Inbox, 3 unread'. On a link it goes on the `<a>`. */
  'aria-label'?: string;
  /**
   * The keys that run this row's action from anywhere on the page, such as 'Meta+/ Control+/'. A screen reader
   * reads it with the row. Use the names the ARIA spec uses (Meta, Control, Shift, Alt, then the key), with a
   * space between the Mac and the other form. It only tells; the page still needs its own `useHotkey`. Show the
   * keys to sighted people in `tag`. On a link it goes on the `<a>`.
   */
  'aria-keyshortcuts'?: string;
  /** For a row that shows or hides others (a group of places): whether they are shown. Use with `role="button"`. On a link it goes on the `<a>`. */
  'aria-expanded'?: boolean;
  /**
   * `2` indents the row one step, for a place inside another place. `3` indents it two steps, only for a place
   * inside a level 2 place. Nothing goes deeper. Default 1. The indent is visual only and a screen reader does
   * not hear it, so the names or the order must still make sense without it.
   */
  level?: 1 | 2 | 3;
  /**
   * The row cannot be chosen now. Default false. It is dimmed, has `aria-disabled="true"` and tabIndex -1 (in
   * place of any `tabIndex`), so Tab and a navigable Menu's arrow keys skip it. `onClick` is not called, by a
   * click, Enter or Space. `href` is ignored: there is no link, and `role` and the `aria-*` props go on the row.
   * A selected row keeps its fill. `AppShell`'s phone menu stays open on a press. Disable `rightAction` yourself.
   * A person cannot reach the row with Tab to learn why: when they need to know, keep it pressable and say why
   * on press, or show the reason in text they can see.
   */
  disabled?: boolean;
  /**
   * Makes the row a place a list row can be dropped on: a row dragged out of an `ItemList` with `draggable` or
   * `onReorder`. It gets the row's id, once, on the drop. While such a drag is over the row it shows the selected
   * fill and a 2px outline around it, like the focus ring, and clears them when the drag leaves, ends elsewhere or
   * drops. A dragged file or text shows nothing and does nothing. Not called while `disabled`. A row dragged from
   * another window of the same app is accepted too, so the id may be one this page does not know: check it. A drop
   * is a pointer action: give the same move a keyboard way, such as `onClick` opening a place to choose.
   */
  onDropItem?: (id: string) => void;
}

// Hooks live only in DropMenuItem, so a MenuItem without onDropItem stays a plain function of its props
type DropState = { over: boolean; setOver: (over: boolean) => void };

export default function MenuItem(props: MenuItemProps) {
  return props.onDropItem ? <DropMenuItem {...props} /> : renderMenuItem(props, null);
}

function DropMenuItem(props: MenuItemProps) {
  // A list row is being dragged over this row
  const [over, setOver] = useState(false);
  const accepts = !props.disabled;
  useEffect(() => {
    if (!over) return;
    // The drag can end anywhere without a leave on this row (Escape, a drop elsewhere)
    const clear = () => setOver(false);
    window.addEventListener('dragend', clear, true);
    window.addEventListener('drop', clear, true);
    return () => {
      window.removeEventListener('dragend', clear, true);
      window.removeEventListener('drop', clear, true);
    };
  }, [over]);
  return renderMenuItem(props, { over: over && accepts, setOver });
}

function renderMenuItem({
  href,
  iconName,
  icon,
  userHandle,
  userImgUrl,
  label,
  secondLabel,
  isSelected,
  onClick,
  className = '',
  size = 'medium',
  tag,
  iconRight,
  rightAction,
  role = 'menuitem',
  id,
  isActive = false,
  'aria-selected': ariaSelected,
  tabIndex,
  color = 'default',
  'aria-current': ariaCurrent,
  'aria-label': ariaLabel,
  'aria-expanded': ariaExpanded,
  'aria-keyshortcuts': ariaKeyShortcuts,
  level = 1,
  disabled = false,
  onDropItem,
}: MenuItemProps, drop: DropState | null) {
  // Size-based icon and text classes
  const iconSize = { tiny: 'w-4 h-4', small: 'w-5 h-5', medium: 'w-6 h-6' }[size];
  // A component (a function, or what forwardRef and memo return) is drawn like a named icon
  const iconComponent = !React.isValidElement(icon) && (typeof icon === 'function' || (typeof icon === 'object' && icon !== null && ('render' in icon || 'type' in icon)))
    ? (icon as IconComponent)
    : undefined;
  const labelClass = { tiny: 'text-caption', small: 'text-body2', medium: 'text-body1' }[size];
  const secondLabelClass = size === 'tiny' ? 'text-caption' : 'text-body2';
  // One step smaller than the row so a tag never makes its row taller
  const tagSize = { tiny: 'tiny', small: 'tiny', medium: 'small' }[size] as 'tiny' | 'small';
  const paddingClass = size === 'tiny' ? 'p-1' : 'p-2';
  // While a list row is over this row it looks selected, with an outline so the shape says it too. The outline sits
  // outside the fill, as the focus ring does, so it shows against the page in every theme and mode.
  const over = !!drop?.over;
  const accepts = !!drop && !disabled;
  const isItemDrag = (e: React.DragEvent) => Array.from(e.dataTransfer.types).includes(ITEM_DRAG_TYPE);
  const lit = !!isSelected || over;
  const danger = color === 'danger' && !lit;
  // A disabled row is never a link, so everything a plain row carries stays on it
  const link = disabled ? undefined : href;

  const content = (
    <div
      id={id}
      role={link ? undefined : role}
      // A link wrapper is already focusable; otherwise the row itself takes focus
      tabIndex={disabled ? -1 : link ? undefined : tabIndex ?? 0}
      aria-disabled={disabled || undefined}
      aria-selected={role === 'option' ? ariaSelected ?? !!isSelected : undefined}
      aria-checked={!link && role === 'menuitemradio' ? !!isSelected : undefined}
      aria-current={link ? undefined : ariaCurrent}
      aria-label={link ? undefined : ariaLabel}
      aria-expanded={link ? undefined : ariaExpanded}
      aria-keyshortcuts={link ? undefined : ariaKeyShortcuts}
      className={`
        flex items-center ${paddingClass} rounded-control ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} justify-between text-left ${stateTransition} ${focusRing}
        ${lit
          ? 'bg-primary-dark text-primary-contrast'
          : disabled ? '' : `hover:bg-background-accent200 ${isActive ? 'bg-background-accent200' : ''}`}
        ${className}${over ? ' outline outline-2 outline-offset-2 outline-fg-primary' : ''}
      `}
      style={{ width: '100%' }}
      {...(disabled ? {} : pressable())}
      // A link row's onClick is on the <a>: a click on the row bubbles to it, and Enter on the link reaches it
      onClick={disabled || link ? undefined : onClick}
      onDragEnter={accepts ? (e) => {
        if (!isItemDrag(e)) return;
        e.preventDefault();
        drop?.setOver(true);
      } : undefined}
      onDragOver={accepts ? (e) => {
        if (!isItemDrag(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        drop?.setOver(true);
      } : undefined}
      onDragLeave={accepts ? (e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) drop?.setOver(false);
      } : undefined}
      onDrop={accepts ? (e) => {
        if (!isItemDrag(e)) return;
        e.preventDefault();
        drop?.setOver(false);
        const id = e.dataTransfer.getData(ITEM_DRAG_TYPE);
        if (id) onDropItem?.(id);
      } : undefined}
      onKeyDown={(e) => {
        if (!link && e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          // No click from a disabled row, so nothing around it takes the key as a choice
          if (!disabled) e.currentTarget.click();
        }
      }}
    >
      {/* Left group: icon/userImg + label with 8px gap */}
      <div className="flex items-center gap-2 min-w-0">
        {userImgUrl ? (
          <UserImage userHandle={userHandle || ''} userImgUrl={userImgUrl} />
        ) : icon && !iconComponent ? (
          <span className={`${iconSize} flex-shrink-0 flex items-center justify-center${danger ? ' text-error-text' : ''}`}>{icon as React.ReactNode}</span>
        ) : (
          <IconSlot
            icon={iconComponent ?? iconName}
            className={`${iconSize} flex-shrink-0 ${lit ? 'text-primary-contrast' : danger ? 'text-error-text' : 'text-fg-secondary'}`}
          />
        )}
        <div className="flex flex-col min-w-0">
          <span className={`truncate ${labelClass} ${lit ? 'text-primary-contrast' : danger ? 'text-error-text' : 'text-fg-primary'}`}>
            {label}
          </span>
          {secondLabel && (
            <span className={`truncate ${secondLabelClass} opacity-70 ${lit ? 'text-primary-contrast' : 'text-fg-primary'}`}>
              {secondLabel}
            </span>
          )}
        </div>
      </div>

      {/* Right group: tag + icon aligned to the right */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {tag && (
          <Tag
            variant={tag.variant || 'contained'}
            size={tagSize}
            label={tag.label}
            iconName={tag.iconName as any}
            // 'default' has a fill that stays visible on the menu background
            color={tag.color ?? 'default'}
            onSelectedRow={lit}
          />
        )}
        <IconSlot
          icon={iconRight}
          className={`${iconSize} ${lit ? 'text-primary-contrast' : 'text-fg-secondary'} flex-shrink-0`}
        />
        {rightAction && (
          <div onClick={(e) => e.stopPropagation()}>
            {rightAction}
          </div>
        )}
      </div>
    </div>
  );

  const row = link ? <NextLink href={link} onClick={onClick} aria-label={ariaLabel} aria-current={ariaCurrent} aria-expanded={ariaExpanded} aria-keyshortcuts={ariaKeyShortcuts} tabIndex={tabIndex} className={`block rounded-control ${focusRing}`}>{content}</NextLink> : content;
  if (level === 1) return row;
  return <div className={level === 3 ? 'pl-12' : 'pl-6'}>{row}</div>;
}