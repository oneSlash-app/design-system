'use client';
import React from 'react';
import type { icons } from 'lucide-react';
import IconSlot, { type IconComponent } from './iconSlot';
import { pressable } from '../internal/press';
import { focusRing, stateTransition } from './sharedStyles';

type IconName = keyof typeof icons;

interface TagProps {
  variant: 'contained' | 'textOnly' | 'dot';
  size: 'medium' | 'small' | 'tiny';
  state?: 'enabled' | 'selected';
  color?: 'default' | 'success' | 'warning' | 'error' | 'info';
  label: React.ReactNode;
  secondLabel?: string;
  iconName?: IconName;
  /** An icon component (only that icon is bundled) or an element. Wins over `iconName`. */
  icon?: IconComponent | React.ReactElement;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  /** Only applies to a clickable tag: dims it, drops it from the tab order and ignores clicks */
  disabled?: boolean;
  /** The tag's name, when the label alone does not say it (a reaction: 'Thumbs up, 3 reactions'). On the button when clickable; a static tag with a name gets `role="img"`. */
  'aria-label'?: string;
  /**
   * A clickable tag is a toggle by default and reports `aria-pressed`: right for a filter or a reaction.
   * `false` makes it a plain button with no `aria-pressed`, for an action such as a conversation starter.
   * `state="selected"` still gives the selected look then, but it is only a look. No effect without `onClick`.
   */
  toggle?: boolean;
  /**
   * Set by a row with the selected fill (`bg-primary-dark`), such as a selected `MenuItem`. A `dot` or `textOnly`
   * tag then uses `primary-contrast` for its text, dot and border. A `contained` tag keeps its own fill.
   */
  onSelectedRow?: boolean;
}

// Filled tags use the status `fill` with `onFill` text (the default tag: `secondary.main` with
// `secondary.contrast`); text-only tags use the status `text` token.
// Each pair is checked at 4.5:1 by `npm run check:contrast`.
const colorConfig = {
  default: {
    bg: 'bg-secondary-main',
    text: 'text-secondary-contrast',
    textOnly: 'text-fg-secondary',
    border: 'border-misc-divider',
    dot: 'bg-fg-secondary',
    hasBorderTextOnly: false,
  },
  success: {
    bg: 'bg-success-fill',
    text: 'text-success-onFill',
    textOnly: 'text-success-text',
    border: 'border-success-fill',
    dot: 'bg-success-main',
    hasBorderTextOnly: true,
  },
  warning: {
    bg: 'bg-warning-fill',
    text: 'text-warning-onFill',
    textOnly: 'text-warning-text',
    border: 'border-warning-fill',
    dot: 'bg-warning-main',
    hasBorderTextOnly: true,
  },
  error: {
    bg: 'bg-error-fill',
    text: 'text-error-onFill',
    textOnly: 'text-error-text',
    border: 'border-error-fill',
    dot: 'bg-error-main',
    hasBorderTextOnly: true,
  },
  info: {
    bg: 'bg-info-fill',
    text: 'text-info-onFill',
    textOnly: 'text-info-text',
    border: 'border-info-fill',
    dot: 'bg-info-main',
    hasBorderTextOnly: true,
  },
};

export default function Tag({
  variant,
  size,
  state = 'enabled',
  color,
  label,
  secondLabel,
  iconName,
  icon,
  onClick,
  disabled = false,
  'aria-label': ariaLabel,
  toggle = true,
  onSelectedRow = false,
}: TagProps): React.JSX.Element {

  // Size and padding
  const sizeClasses = {
    medium: 'text-body2 px-2 py-1',
    small: 'text-caption px-2 py-0.5',
    tiny: 'text-caption px-1.5 py-0',
  }[size];

  // Selected state styles
  const isSelected = state === 'selected';

  // When color is provided, use color-based styling
  const colorStyles = color ? colorConfig[color] : null;

  // Background color
  let bgClasses = '';
  if (variant === 'dot') {
    bgClasses = '';
  } else if (colorStyles) {
    bgClasses = variant === 'contained' ? colorStyles.bg : '';
  } else if (isSelected && variant === 'contained') {
    bgClasses = 'bg-accent-main';
  } else if (variant === 'contained') {
    bgClasses = 'bg-background-accent300';
  }

  // On a selected row's fill only primary-contrast is readable; a contained tag keeps its own fill
  const onRowFill = onSelectedRow && variant !== 'contained';

  // Font color
  let fontClasses = '';
  if (onRowFill) {
    fontClasses = 'text-primary-contrast';
  } else if (variant === 'dot') {
    fontClasses = 'text-fg-primary';
  } else if (colorStyles) {
    fontClasses = variant === 'textOnly' ? colorStyles.textOnly : colorStyles.text;
  } else if (isSelected && variant === 'contained') {
    // Selected contained tags sit on accent-main — use the accent contrast token
    fontClasses = 'text-accent-contrast';
  } else if (isSelected) {
    // No fill behind the text: the accent border marks the selection
    fontClasses = 'text-fg-primary';
  } else {
    fontClasses = 'text-fg-primary';
  }

  // Border styles. Every tag has a 1px border (transparent when hidden) so all variants share a height
  let borderClasses = 'border border-transparent';
  if (variant === 'dot') {
    borderClasses = 'border border-transparent';
  } else if (colorStyles) {
    if (variant === 'textOnly' && colorStyles.hasBorderTextOnly) {
      borderClasses = onRowFill ? 'border border-primary-contrast' : `border ${colorStyles.border}`;
    } else if (variant === 'contained') {
      borderClasses = `border ${colorStyles.border}`;
    }
  } else if (isSelected && variant === 'textOnly') {
    borderClasses = onRowFill ? 'border border-primary-contrast' : 'border border-accent-main';
  } else if (variant === 'contained') {
    borderClasses = 'border border-misc-divider';
  }

  // Dot color
  const dotColor = onRowFill ? 'bg-primary-contrast' : colorStyles?.dot || colorConfig.default.dot;

  const isDisabled = !!onClick && disabled;

  // Hover (only when not selected, not disabled, no color, and onClick is provided)
  const hoverClasses = !isSelected && !isDisabled && !color && variant === 'contained' && onClick
    ? 'hover:bg-background-accent200'
    : '';

  const cursorClass = isDisabled ? 'cursor-not-allowed opacity-50' : onClick && !isSelected ? 'cursor-pointer' : '';

  // inline-flex so a tag wraps its content instead of stretching to its container
  const baseClasses = `inline-flex items-center gap-1 rounded-full whitespace-nowrap ${stateTransition}`;

  // A clickable tag is a keyboard-reachable button, a toggle unless `toggle` is false
  const interactiveProps = onClick
    ? {
        role: 'button',
        tabIndex: isDisabled ? -1 : 0,
        'aria-pressed': toggle ? isSelected : undefined,
        'aria-disabled': isDisabled || undefined,
        onClick: isDisabled ? undefined : onClick,
        onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.currentTarget.click();
          }
        },
      }
    : {};

  return (
    <div
      className={`${baseClasses} ${sizeClasses} ${bgClasses} ${fontClasses} ${borderClasses} ${hoverClasses} ${cursorClass} ${onClick ? focusRing : ''}`}
      aria-label={ariaLabel}
      // A name on a plain div is not valid; a static tag with a name is an image of its label
      role={!onClick && ariaLabel ? 'img' : undefined}
      {...interactiveProps}
      {...(onClick && !isDisabled ? pressable() : {})}
    >
      {variant === 'dot' && (
        <span className={`w-3 h-3 rounded-full flex-shrink-0 ${dotColor}`} />
      )}
      {variant !== 'dot' && <IconSlot icon={icon ?? iconName} className={`${size === 'tiny' ? 'w-3 h-3' : 'w-4 h-4'} flex-shrink-0`} />}
      <div className="flex flex-col text-center">
        <span>{label}</span>
        {secondLabel && (
          <span className="text-caption opacity-70">{secondLabel}</span>
        )}
      </div>
    </div>
  );
}