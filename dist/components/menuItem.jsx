'use client';
import React, { useEffect, useState } from 'react';
import IconSlot from './iconSlot';
import NextLink from 'next/link';
import UserImage from './userImage';
import Tag from './tag';
import { pressable } from '../internal/press';
import { focusRing, stateTransition } from './sharedStyles';
import { ITEM_DRAG_TYPE } from '../internal/reorder';
export default function MenuItem(props) {
    return props.onDropItem ? <DropMenuItem {...props}/> : renderMenuItem(props, null);
}
function DropMenuItem(props) {
    // A list row is being dragged over this row
    const [over, setOver] = useState(false);
    const accepts = !props.disabled;
    useEffect(() => {
        if (!over)
            return;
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
function renderMenuItem({ href, iconName, icon, userHandle, userImgUrl, label, secondLabel, isSelected, onClick, className = '', size = 'medium', tag, iconRight, rightAction, role = 'menuitem', id, isActive = false, 'aria-selected': ariaSelected, tabIndex, color = 'default', 'aria-current': ariaCurrent, 'aria-label': ariaLabel, 'aria-expanded': ariaExpanded, 'aria-keyshortcuts': ariaKeyShortcuts, level = 1, disabled = false, onDropItem, }, drop) {
    // Size-based icon and text classes
    const iconSize = { tiny: 'w-4 h-4', small: 'w-5 h-5', medium: 'w-6 h-6' }[size];
    // A component (a function, or what forwardRef and memo return) is drawn like a named icon
    const iconComponent = !React.isValidElement(icon) && (typeof icon === 'function' || (typeof icon === 'object' && icon !== null && ('render' in icon || 'type' in icon)))
        ? icon
        : undefined;
    const labelClass = { tiny: 'text-caption', small: 'text-body2', medium: 'text-body1' }[size];
    const secondLabelClass = size === 'tiny' ? 'text-caption' : 'text-body2';
    // One step smaller than the row so a tag never makes its row taller
    const tagSize = { tiny: 'tiny', small: 'tiny', medium: 'small' }[size];
    const paddingClass = size === 'tiny' ? 'p-1' : 'p-2';
    // While a list row is over this row it looks selected, with an outline so the shape says it too. The outline sits
    // outside the fill, as the focus ring does, so it shows against the page in every theme and mode.
    const over = !!drop?.over;
    const accepts = !!drop && !disabled;
    const isItemDrag = (e) => Array.from(e.dataTransfer.types).includes(ITEM_DRAG_TYPE);
    const lit = !!isSelected || over;
    const danger = color === 'danger' && !lit;
    // A disabled row is never a link, so everything a plain row carries stays on it
    const link = disabled ? undefined : href;
    const content = (<div id={id} role={link ? undefined : role} 
    // A link wrapper is already focusable; otherwise the row itself takes focus
    tabIndex={disabled ? -1 : link ? undefined : tabIndex ?? 0} aria-disabled={disabled || undefined} aria-selected={role === 'option' ? ariaSelected ?? !!isSelected : undefined} aria-checked={!link && role === 'menuitemradio' ? !!isSelected : undefined} aria-current={link ? undefined : ariaCurrent} aria-label={link ? undefined : ariaLabel} aria-expanded={link ? undefined : ariaExpanded} aria-keyshortcuts={link ? undefined : ariaKeyShortcuts} className={`
        flex items-center ${paddingClass} rounded-control ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} justify-between text-left ${stateTransition} ${focusRing}
        ${lit
            ? 'bg-primary-dark text-primary-contrast'
            : disabled ? '' : `hover:bg-background-accent200 ${isActive ? 'bg-background-accent200' : ''}`}
        ${className}${over ? ' outline outline-2 outline-offset-2 outline-fg-primary' : ''}
      `} style={{ width: '100%' }} {...(disabled ? {} : pressable())} 
    // A link row's onClick is on the <a>: a click on the row bubbles to it, and Enter on the link reaches it
    onClick={disabled || link ? undefined : onClick} onDragEnter={accepts ? (e) => {
            if (!isItemDrag(e))
                return;
            e.preventDefault();
            drop?.setOver(true);
        } : undefined} onDragOver={accepts ? (e) => {
            if (!isItemDrag(e))
                return;
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            drop?.setOver(true);
        } : undefined} onDragLeave={accepts ? (e) => {
            if (!e.currentTarget.contains(e.relatedTarget))
                drop?.setOver(false);
        } : undefined} onDrop={accepts ? (e) => {
            if (!isItemDrag(e))
                return;
            e.preventDefault();
            drop?.setOver(false);
            const id = e.dataTransfer.getData(ITEM_DRAG_TYPE);
            if (id)
                onDropItem?.(id);
        } : undefined} onKeyDown={(e) => {
            if (!link && e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                // No click from a disabled row, so nothing around it takes the key as a choice
                if (!disabled)
                    e.currentTarget.click();
            }
        }}>
      {/* Left group: icon/userImg + label with 8px gap */}
      <div className="flex items-center gap-2 min-w-0">
        {userImgUrl ? (<UserImage userHandle={userHandle || ''} userImgUrl={userImgUrl}/>) : icon && !iconComponent ? (<span className={`${iconSize} flex-shrink-0 flex items-center justify-center${danger ? ' text-error-text' : ''}`}>{icon}</span>) : (<IconSlot icon={iconComponent ?? iconName} className={`${iconSize} flex-shrink-0 ${lit ? 'text-primary-contrast' : danger ? 'text-error-text' : 'text-fg-secondary'}`}/>)}
        <div className="flex flex-col min-w-0">
          <span className={`truncate ${labelClass} ${lit ? 'text-primary-contrast' : danger ? 'text-error-text' : 'text-fg-primary'}`}>
            {label}
          </span>
          {secondLabel && (<span className={`truncate ${secondLabelClass} opacity-70 ${lit ? 'text-primary-contrast' : 'text-fg-primary'}`}>
              {secondLabel}
            </span>)}
        </div>
      </div>

      {/* Right group: tag + icon aligned to the right */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {tag && (<Tag variant={tag.variant || 'contained'} size={tagSize} label={tag.label} iconName={tag.iconName} 
        // 'default' has a fill that stays visible on the menu background
        color={tag.color ?? 'default'} onSelectedRow={lit}/>)}
        <IconSlot icon={iconRight} className={`${iconSize} ${lit ? 'text-primary-contrast' : 'text-fg-secondary'} flex-shrink-0`}/>
        {rightAction && (<div onClick={(e) => e.stopPropagation()}>
            {rightAction}
          </div>)}
      </div>
    </div>);
    const row = link ? <NextLink href={link} onClick={onClick} aria-label={ariaLabel} aria-current={ariaCurrent} aria-expanded={ariaExpanded} aria-keyshortcuts={ariaKeyShortcuts} tabIndex={tabIndex} className={`block rounded-control ${focusRing}`}>{content}</NextLink> : content;
    if (level === 1)
        return row;
    return <div className={level === 3 ? 'pl-12' : 'pl-6'}>{row}</div>;
}
