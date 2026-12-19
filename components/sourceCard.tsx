'use client';
import React, { forwardRef } from 'react';
import NextLink from 'next/link';
import IconSlot, { type IconSource } from './iconSlot';
import { focusRing, stateTransition } from './sharedStyles';

interface SourceCardProps {
  /** Shown at the left in secondary color. A Lucide icon name, an icon component or an element. */
  icon?: IconSource;
  /** One line; a longer title is cut with an ellipsis */
  title: string;
  /** One line of secondary text under the title: where the source lives, or its date */
  meta?: string;
  /** Makes the card a link. A path goes through `next/link`; an `http(s)://` URL is a plain `<a>`. */
  href?: string;
  /** Makes the card a button. Ignored when `href` is set: the link wins and `onClick` does not run. */
  onClick?: () => void;
  /**
   * With `href`: hears the link's click, also from Enter and from a click with a modifier key. The link still opens
   * unless this calls `event.preventDefault()`. A middle click does not call it. Ignored without `href`.
   * Default none. It changes no role or name.
   */
  onLinkClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  /** A short text at the right end ('Open'), in the info text color. Shown only on a link or button card, and part of its accessible name. */
  action?: string;
  /** With `href`: open in a new tab. Another site (`http(s)://`) always opens in a new tab. */
  openInNewTab?: boolean;
  /** Overrides the accessible name of a link or button card: by default the title, the meta and the action, joined with commas */
  'aria-label'?: string;
}

// The card for one thing an agent read or made. With `href` or `onClick` it is a link or a
// button with a hover look and a focus ring; with neither it is plain static text: no role,
// no hover, no pointer. It fills the width of its parent, so a Grid cell gives it its size.
// Like Link, it only sets new-tab attributes and shows no extra icon.
/** The ref reaches the link or the button, so a page can move focus back to the card that opened something. A static card has no ref target. */
const SourceCard: React.ForwardRefExoticComponent<SourceCardProps & React.RefAttributes<HTMLButtonElement | HTMLAnchorElement>> = forwardRef<HTMLAnchorElement | HTMLButtonElement, SourceCardProps>(function SourceCard({
  icon,
  title,
  meta,
  href,
  onClick,
  onLinkClick,
  action,
  openInNewTab = false,
  'aria-label': ariaLabel,
}, ref) {
  const interactive = href !== undefined || onClick !== undefined;
  const showAction = interactive && !!action;
  // A link or button is named in one string, so the parts are read with a pause between them
  const name = ariaLabel ?? [title, meta, showAction && action].filter(Boolean).join(', ');
  const classes = `flex w-full min-w-0 items-center gap-medium rounded-container border border-fg-disabled p-3 text-left${
    interactive ? ` cursor-pointer hover:bg-background-accent200 ${stateTransition} ${focusRing}` : ''
  }`;

  const content = (
    <>
      {icon && (
        <span aria-hidden="true" className="flex shrink-0">
          <IconSlot icon={icon} className="size-5 text-fg-secondary" />
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        {/* Block-level lines, so a static card's title and meta are read as two words, not run together */}
        <span className="truncate text-body1 text-fg-primary">{title}</span>
        {meta && <span className="truncate text-caption text-fg-secondary">{meta}</span>}
      </span>
      {showAction && <span className="shrink-0 text-body2 text-info-text">{action}</span>}
    </>
  );

  if (href !== undefined) {
    const isExternal = href.startsWith('http://') || href.startsWith('https://');
    const newTab = openInNewTab || isExternal;
    const props = {
      className: classes,
      'aria-label': name,
      onClick: onLinkClick,
      ...(newTab && { target: '_blank', rel: 'noopener noreferrer' }),
    };
    if (newTab) {
      return <a href={href} {...props} ref={ref as React.Ref<HTMLAnchorElement>}>{content}</a>;
    }
    return <NextLink href={href} {...props} ref={ref as React.Ref<HTMLAnchorElement>}>{content}</NextLink>;
  }

  if (onClick) {
    return (
      <button ref={ref as React.Ref<HTMLButtonElement>} type="button" className={classes} onClick={onClick} aria-label={name}>
        {content}
      </button>
    );
  }

  return <div className={classes}>{content}</div>;
});

export default SourceCard;
