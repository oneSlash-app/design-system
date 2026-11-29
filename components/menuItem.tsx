'use client';
import React from 'react';
import IconSlot from './iconSlot';
import NextLink from 'next/link';
import UserImage from './userImage';
import Tag from './tag';
import { focusRing, pressFeedbackAny, stateTransition } from './sharedStyles';


interface MenuItemProps {
  /** Renders the row as a link. The link has no `role`, so a navigable Menu's arrow keys skip it: use `onClick` items there. */
  href?: string;
  iconName?: string;
  icon?: React.ReactNode; // Custom left icon (e.g. a brand logo); wins over iconName
  userHandle?: string;
  userImgUrl?: string;
  label: string;
  secondLabel?: string;
  isSelected?: boolean;
  onClick?: any;
  className?: string;
  size?: 'tiny' | 'small' | 'medium';
  tag?: {
    label: React.ReactNode;
    iconName?: string;
    color?: 'default' | 'success' | 'warning' | 'error' | 'info';
    variant?: 'contained' | 'textOnly' | 'dot';
  };
  iconRight?: string;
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
  /** For a row that shows or hides others (a group of places): whether they are shown. Use with `role="button"`. On a link it goes on the `<a>`. */
  'aria-expanded'?: boolean;
  /** `2` indents the row one step, for a place inside another place. Default 1. */
  level?: 1 | 2;
}

export default function MenuItem({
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
  level = 1,
}: MenuItemProps) {
  // Size-based icon and text classes
  const iconSize = { tiny: 'w-4 h-4', small: 'w-5 h-5', medium: 'w-6 h-6' }[size];
  const labelClass = { tiny: 'text-caption', small: 'text-body2', medium: 'text-body1' }[size];
  const secondLabelClass = size === 'tiny' ? 'text-caption' : 'text-body2';
  // One step smaller than the row so a tag never makes its row taller
  const tagSize = { tiny: 'tiny', small: 'tiny', medium: 'small' }[size] as 'tiny' | 'small';
  const paddingClass = size === 'tiny' ? 'p-1' : 'p-2';
  const danger = color === 'danger' && !isSelected;

  const content = (
    <div
      id={id}
      role={href ? undefined : role}
      // A link wrapper is already focusable; otherwise the row itself takes focus
      tabIndex={href ? undefined : tabIndex ?? 0}
      aria-selected={role === 'option' ? ariaSelected ?? !!isSelected : undefined}
      aria-checked={!href && role === 'menuitemradio' ? !!isSelected : undefined}
      aria-current={href ? undefined : ariaCurrent}
      aria-label={href ? undefined : ariaLabel}
      aria-expanded={href ? undefined : ariaExpanded}
      className={`
        flex items-center ${paddingClass} rounded-control cursor-pointer justify-between text-left ${stateTransition} ${pressFeedbackAny} ${focusRing}
        ${isSelected
          ? 'bg-primary-dark text-primary-contrast'
          : `hover:bg-background-accent200 ${isActive ? 'bg-background-accent200' : ''}`}
        ${className}
      `}
      style={{ width: '100%' }}
      onClick={onClick}
      onKeyDown={(e) => {
        if (!href && e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          e.currentTarget.click();
        }
      }}
    >
      {/* Left group: icon/userImg + label with 8px gap */}
      <div className="flex items-center gap-2 min-w-0">
        {userImgUrl ? (
          <UserImage userHandle={userHandle || ''} userImgUrl={userImgUrl} />
        ) : icon ? (
          <span className={`${iconSize} flex-shrink-0 flex items-center justify-center${danger ? ' text-error-text' : ''}`}>{icon}</span>
        ) : (
          <IconSlot
            icon={iconName}
            className={`${iconSize} flex-shrink-0 ${isSelected ? 'text-primary-contrast' : danger ? 'text-error-text' : 'text-fg-secondary'}`}
          />
        )}
        <div className="flex flex-col min-w-0">
          <span className={`truncate ${labelClass} ${isSelected ? 'text-primary-contrast' : danger ? 'text-error-text' : 'text-fg-primary'}`}>
            {label}
          </span>
          {secondLabel && (
            <span className={`truncate ${secondLabelClass} opacity-70 ${isSelected ? 'text-primary-contrast' : 'text-fg-primary'}`}>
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
            onSelectedRow={!!isSelected}
          />
        )}
        <IconSlot
          icon={iconRight}
          className={`${iconSize} ${isSelected ? 'text-primary-contrast' : 'text-fg-secondary'} flex-shrink-0`}
        />
        {rightAction && (
          <div onClick={(e) => e.stopPropagation()}>
            {rightAction}
          </div>
        )}
      </div>
    </div>
  );

  const row = href ? <NextLink href={href} aria-label={ariaLabel} aria-current={ariaCurrent} aria-expanded={ariaExpanded} tabIndex={tabIndex} className={`block rounded-control ${focusRing}`}>{content}</NextLink> : content;
  return level === 2 ? <div className="pl-6">{row}</div> : row;
}