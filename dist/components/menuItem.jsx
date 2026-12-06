'use client';
import React from 'react';
import IconSlot from './iconSlot';
import NextLink from 'next/link';
import UserImage from './userImage';
import Tag from './tag';
import { focusRing, pressFeedbackAny, stateTransition } from './sharedStyles';
export default function MenuItem(_a) {
    var _b;
    var href = _a.href, iconName = _a.iconName, icon = _a.icon, userHandle = _a.userHandle, userImgUrl = _a.userImgUrl, label = _a.label, secondLabel = _a.secondLabel, isSelected = _a.isSelected, onClick = _a.onClick, _c = _a.className, className = _c === void 0 ? '' : _c, _d = _a.size, size = _d === void 0 ? 'medium' : _d, tag = _a.tag, iconRight = _a.iconRight, rightAction = _a.rightAction, _e = _a.role, role = _e === void 0 ? 'menuitem' : _e, id = _a.id, _f = _a.isActive, isActive = _f === void 0 ? false : _f, ariaSelected = _a["aria-selected"], tabIndex = _a.tabIndex, _g = _a.color, color = _g === void 0 ? 'default' : _g, ariaCurrent = _a["aria-current"], ariaLabel = _a["aria-label"], ariaExpanded = _a["aria-expanded"], ariaKeyShortcuts = _a["aria-keyshortcuts"], _h = _a.level, level = _h === void 0 ? 1 : _h, _j = _a.disabled, disabled = _j === void 0 ? false : _j;
    // Size-based icon and text classes
    var iconSize = { tiny: 'w-4 h-4', small: 'w-5 h-5', medium: 'w-6 h-6' }[size];
    var labelClass = { tiny: 'text-caption', small: 'text-body2', medium: 'text-body1' }[size];
    var secondLabelClass = size === 'tiny' ? 'text-caption' : 'text-body2';
    // One step smaller than the row so a tag never makes its row taller
    var tagSize = { tiny: 'tiny', small: 'tiny', medium: 'small' }[size];
    var paddingClass = size === 'tiny' ? 'p-1' : 'p-2';
    var danger = color === 'danger' && !isSelected;
    // A disabled row is never a link, so everything a plain row carries stays on it
    var link = disabled ? undefined : href;
    var content = (<div id={id} role={link ? undefined : role} 
    // A link wrapper is already focusable; otherwise the row itself takes focus
    tabIndex={disabled ? -1 : link ? undefined : tabIndex !== null && tabIndex !== void 0 ? tabIndex : 0} aria-disabled={disabled || undefined} aria-selected={role === 'option' ? ariaSelected !== null && ariaSelected !== void 0 ? ariaSelected : !!isSelected : undefined} aria-checked={!link && role === 'menuitemradio' ? !!isSelected : undefined} aria-current={link ? undefined : ariaCurrent} aria-label={link ? undefined : ariaLabel} aria-expanded={link ? undefined : ariaExpanded} aria-keyshortcuts={link ? undefined : ariaKeyShortcuts} className={"\n        flex items-center ".concat(paddingClass, " rounded-control ").concat(disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer', " justify-between text-left ").concat(stateTransition, " ").concat(disabled ? '' : pressFeedbackAny, " ").concat(focusRing, "\n        ").concat(isSelected
            ? 'bg-primary-dark text-primary-contrast'
            : disabled ? '' : "hover:bg-background-accent200 ".concat(isActive ? 'bg-background-accent200' : ''), "\n        ").concat(className, "\n      ")} style={{ width: '100%' }} 
    // A link row's onClick is on the <a>: a click on the row bubbles to it, and Enter on the link reaches it
    onClick={disabled || link ? undefined : onClick} onKeyDown={function (e) {
            if (!link && e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                // No click from a disabled row, so nothing around it takes the key as a choice
                if (!disabled)
                    e.currentTarget.click();
            }
        }}>
      {/* Left group: icon/userImg + label with 8px gap */}
      <div className="flex items-center gap-2 min-w-0">
        {userImgUrl ? (<UserImage userHandle={userHandle || ''} userImgUrl={userImgUrl}/>) : icon ? (<span className={"".concat(iconSize, " flex-shrink-0 flex items-center justify-center").concat(danger ? ' text-error-text' : '')}>{icon}</span>) : (<IconSlot icon={iconName} className={"".concat(iconSize, " flex-shrink-0 ").concat(isSelected ? 'text-primary-contrast' : danger ? 'text-error-text' : 'text-fg-secondary')}/>)}
        <div className="flex flex-col min-w-0">
          <span className={"truncate ".concat(labelClass, " ").concat(isSelected ? 'text-primary-contrast' : danger ? 'text-error-text' : 'text-fg-primary')}>
            {label}
          </span>
          {secondLabel && (<span className={"truncate ".concat(secondLabelClass, " opacity-70 ").concat(isSelected ? 'text-primary-contrast' : 'text-fg-primary')}>
              {secondLabel}
            </span>)}
        </div>
      </div>

      {/* Right group: tag + icon aligned to the right */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {tag && (<Tag variant={tag.variant || 'contained'} size={tagSize} label={tag.label} iconName={tag.iconName} 
        // 'default' has a fill that stays visible on the menu background
        color={(_b = tag.color) !== null && _b !== void 0 ? _b : 'default'} onSelectedRow={!!isSelected}/>)}
        <IconSlot icon={iconRight} className={"".concat(iconSize, " ").concat(isSelected ? 'text-primary-contrast' : 'text-fg-secondary', " flex-shrink-0")}/>
        {rightAction && (<div onClick={function (e) { return e.stopPropagation(); }}>
            {rightAction}
          </div>)}
      </div>
    </div>);
    var row = link ? <NextLink href={link} onClick={onClick} aria-label={ariaLabel} aria-current={ariaCurrent} aria-expanded={ariaExpanded} aria-keyshortcuts={ariaKeyShortcuts} tabIndex={tabIndex} className={"block rounded-control ".concat(focusRing)}>{content}</NextLink> : content;
    if (level === 1)
        return row;
    return <div className={level === 3 ? 'pl-12' : 'pl-6'}>{row}</div>;
}
