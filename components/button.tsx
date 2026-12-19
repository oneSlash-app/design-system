'use client';
import React, { forwardRef } from 'react';
import NextLink from 'next/link';
import IconSlot, { type IconSource } from './iconSlot';
import { LoadingSmall } from './loadingScreen';
import { pressable } from '../internal/press';
import { focusRing, focusRingDanger, stateTransition } from './sharedStyles';

/** `aria-*`, `data-*`, `id` and `title` are forwarded to the rendered `<button>` (or `<a>` when `href` is set) */
interface ButtonProps extends React.AriaAttributes {
  id?: string;
  title?: string;
  [dataAttr: `data-${string}`]: string | number | boolean | undefined;
  size: 'tiny' | 'small' | 'medium' | 'large';
  type: 'primary' | 'secondary' | 'tertiary' | 'textOnly';
  color?: 'default' | 'danger';
  state: 'enabled' | 'hovered' | 'focused' | 'disabled' | 'selected';
  label: string;
  secondLabel?: string;
  /** A Lucide icon name, an icon component (only that icon is bundled) or an element (`<Plus />`, the form a Server Component can pass) */
  decoIcon?: IconSource;
  /** A Lucide icon name, an icon component (only that icon is bundled) or an element (`<Plus />`, the form a Server Component can pass) */
  actionIcon?: IconSource;
  onClickButton?: any;
  onClickActionIcon?: () => void;
  className?: string;
  /** Fills the width of its container, as a `<button>` and as a link. Without it a link Button is as wide as its label. */
  fullWidth?: boolean;
  /** Shows a spinner in the icon slot and keeps the label. The button stays focusable (`aria-disabled`) and ignores presses, so a form cannot submit twice. */
  loading?: boolean;
  /**
   * With `state="disabled"`: the button keeps its place in the Tab order and keeps focus, so a person who just
   * pressed it does not lose their place, and a screen reader still finds it and hears it is dimmed. It gets
   * `aria-disabled` in place of `disabled` and ignores presses, as `loading` does. Default false. Say why it is
   * disabled in text the person can see.
   */
  focusableWhenDisabled?: boolean;
  /** Renders a link that looks like the button. A path goes through `next/link`; an `http(s)://` URL is a plain `<a>`. */
  href?: string;
  /** With `href`: open the link in a new tab */
  openInNewTab?: boolean;
  /** With `href` to a path: replace the current history entry instead of adding one */
  replace?: boolean;
  /** The `<button>`'s own `type`. Use `submit` for a form's submit button. Defaults to `button`. */
  htmlType?: 'button' | 'submit' | 'reset';
}

/** The ref reaches the `<button>`, or the `<a>` when `href` is set, so a page can move focus to it */
const Button: React.ForwardRefExoticComponent<ButtonProps & React.RefAttributes<HTMLButtonElement | HTMLAnchorElement>> = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(function Button({
  size,
  type,
  color = 'default',
  state,
  label,
  secondLabel,
  decoIcon,
  actionIcon,
  onClickButton,
  onClickActionIcon,
  className = '',
  fullWidth = false,
  loading = false,
  focusableWhenDisabled = false,
  href,
  openInNewTab = false,
  replace,
  htmlType = 'button',
  ...rest
}, ref) {
  const isLink = href !== undefined;
  // Disabled but still focusable: aria-disabled in place of the disabled attribute
  const softDisabled = state === 'disabled' && focusableWhenDisabled && !isLink;
  // Loading or soft disabled: the button stays focusable and ignores presses
  const ignoresPress = loading || softDisabled;

  // Horizontal padding sits on the button so an icon and the label are inset equally
  const sizeClasses = {
    large: 'text-body1 py-2 px-3 gap-1',
    medium: 'text-body1 py-1 px-2 gap-1',
    small: 'text-body2 py-1 px-2 gap-1',
    tiny: 'text-caption py-px px-1 gap-0.5',
  }[size];

  const sizeIcon = {
    large: 'w-6 h-6',
    medium: 'w-5 h-5',
    small: 'w-4 h-4',
    tiny: 'w-3.5 h-3.5',
  }[size];

  // LoadingSmall sizes are 24/20/16px; pick the one closest to this size's icon
  const spinnerSize = { large: 'large', medium: 'small', small: 'tiny', tiny: 'tiny' }[size] as 'large' | 'small' | 'tiny';

  const baseTypeClasses = {
    default: {
      primary: 'bg-accent-main text-accent-contrast',
      secondary: 'bg-secondary-main text-secondary-contrast',
      tertiary: 'bg-background-accent100 text-fg-primary',
      textOnly: 'text-fg-primary',
    },
    danger: {
      primary: 'bg-error-main text-error-contrast',
      secondary: 'bg-error-alertBg text-error-text',
      // Inset ring instead of a border so it adds no height
      tertiary: 'bg-transparent ring-1 ring-inset ring-error-main text-error-main',
      textOnly: 'text-error-main',
    },
  }[color][type];

  const hoverTypeClasses = {
    default: {
      primary: 'hover:bg-accent-dark',
      secondary: 'hover:bg-secondary-dark',
      tertiary: 'hover:bg-background-accent200',
      textOnly: 'hover:bg-background-accent100',
    },
    danger: {
      primary: 'hover:bg-error-dark',
      secondary: 'hover:bg-error-tint/60',
      tertiary: 'hover:bg-error-main/10',
      textOnly: 'hover:bg-error-main/10',
    },
  }[color][type];

  // Same outline as real keyboard focus (focusRing), so the demo state matches it and
  // paints no box behind a transparent textOnly button
  const focusedOutline = color === 'danger'
    ? 'outline outline-2 outline-offset-2 outline-error-main'
    : 'outline outline-2 outline-offset-2 outline-fg-primary';

  const stateClasses = {
    enabled: 'cursor-pointer',
    focused: focusedOutline,
    disabled: type === 'textOnly'
      ? 'cursor-not-allowed text-fg-disabled bg-transparent'
      : 'cursor-not-allowed text-fg-disabled bg-actionBackground-disabled',
    selected: 'cursor-pointer bg-primary-dark text-primary-contrast',
  };

  // A lone label is centered, which shows once the button is wider than its content (`w-full`).
  // With an action icon the label stays at the start and the icon at the far edge.
  const justify = actionIcon ? 'justify-between' : 'justify-center';

  // A <button> shrinks to its content. An <a> does not, so a link gets a zero-specificity fit width that `w-full` overrides.
  const linkClasses = '[:where(&)]:w-fit';
  const press = state === 'disabled' || loading ? undefined : pressable('lean');

  // Hover is pure CSS; `state="hovered"` and `state="focused"` only exist to show those states in docs
  const buttonClasses = `
    flex flex-row items-center rounded-control ${justify} ${stateTransition} ${isLink ? linkClasses : ''}
    ${color === 'danger' ? focusRingDanger : focusRing}
    ${sizeClasses}
    ${state === 'selected' ? stateClasses.selected : ''}
    ${state === 'enabled' || state === 'hovered' ? `${baseTypeClasses} ${loading ? 'cursor-wait' : `${stateClasses.enabled} ${hoverTypeClasses}`}` : ''}
    ${state === 'focused' ? `${baseTypeClasses} ${hoverTypeClasses} ${stateClasses.focused}` : ''}
    ${state === 'disabled' ? stateClasses.disabled : ''}
    ${className}${fullWidth ? ' w-full' : ''}
  `;

  const content = (
    <>
      {/* Group IconLeft and label in a flex container for left alignment */}
      <div className={`flex items-center ${size === 'tiny' ? 'gap-0.5' : 'gap-1'}`}>
        {loading ? (
          // The spinner's own "Loading" status is hidden: the button keeps its name and says it is busy
          <div aria-hidden="true"><LoadingSmall size={spinnerSize} /></div>
        ) : (
          <IconSlot icon={decoIcon} className={`${sizeIcon} flex-shrink-0`} />
        )}
        <div className={`flex flex-col text-center px-1`}>
          <span className="whitespace-nowrap overflow-hidden truncate">{label}</span>
          {secondLabel && (
            <span className={`whitespace-nowrap overflow-hidden truncate ${size === 'tiny' ? 'text-caption' : 'text-body2'} opacity-70`}>{secondLabel}</span>
          )}
        </div>
      </div>
      {actionIcon && (
        <span
          onClick={(e) => {
            // With no handler of its own, the icon is part of the button and the click goes through
            if (!onClickActionIcon || ignoresPress) return;
            // Don't also trigger the button's own click, or follow the link
            e.stopPropagation();
            if (isLink) e.preventDefault();
            onClickActionIcon();
          }}
          className="cursor-pointer"
        >
          <IconSlot icon={actionIcon} className={`${sizeIcon} flex-shrink-0`} />
        </span>
      )}
    </>
  );

  if (isLink) {
    // A link cannot be disabled: without an href it is not focusable and does nothing
    if (state === 'disabled' || loading) {
      return (
        <a {...rest} ref={ref as React.Ref<HTMLAnchorElement>} role="link" aria-disabled="true" {...(loading ? { 'aria-busy': true } : {})} className={buttonClasses}>
          {content}
        </a>
      );
    }
    const linkProps = {
      ...rest,
      className: buttonClasses,
      onClick: onClickButton,
      ...(openInNewTab && { target: '_blank', rel: 'noopener noreferrer' }),
      ...press,
    };
    // Same rule as Link: next/link for paths, a plain <a> for another site
    if (href.startsWith('http://') || href.startsWith('https://')) {
      return <a href={href} {...linkProps} ref={ref as React.Ref<HTMLAnchorElement>}>{content}</a>;
    }
    return <NextLink href={href} replace={replace} {...linkProps} ref={ref as React.Ref<HTMLAnchorElement>}>{content}</NextLink>;
  }

  return (
    <button
      {...rest}
      ref={ref as React.Ref<HTMLButtonElement>}
      type={htmlType}
      className={buttonClasses}
      disabled={state === 'disabled' && !softDisabled}
      // Spread, so a consumer's own aria-disabled and aria-busy survive when it is not loading
      {...(loading ? { 'aria-disabled': true, 'aria-busy': true } : softDisabled ? { 'aria-disabled': true } : {})}
      // While loading or soft disabled the button stays focusable but ignores presses; preventDefault also stops a form submit
      onClick={ignoresPress ? (e: React.MouseEvent<HTMLButtonElement>) => e.preventDefault() : onClickButton}
      {...press}
    >
      {content}
    </button>
  );
});

export default Button;
