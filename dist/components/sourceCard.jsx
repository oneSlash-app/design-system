'use client';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
import React, { forwardRef } from 'react';
import NextLink from 'next/link';
import IconSlot from './iconSlot';
import { focusRing, stateTransition } from './sharedStyles';
// The card for one thing an agent read or made. With `href` or `onClick` it is a link or a
// button with a hover look and a focus ring; with neither it is plain static text: no role,
// no hover, no pointer. It fills the width of its parent, so a Grid cell gives it its size.
// Like Link, it only sets new-tab attributes and shows no extra icon.
/** The ref reaches the link or the button, so a page can move focus back to the card that opened something. A static card has no ref target. */
var SourceCard = forwardRef(function SourceCard(_a, ref) {
    var icon = _a.icon, title = _a.title, meta = _a.meta, href = _a.href, onClick = _a.onClick, onLinkClick = _a.onLinkClick, action = _a.action, _b = _a.openInNewTab, openInNewTab = _b === void 0 ? false : _b, ariaLabel = _a["aria-label"];
    var interactive = href !== undefined || onClick !== undefined;
    var showAction = interactive && !!action;
    // A link or button is named in one string, so the parts are read with a pause between them
    var name = ariaLabel !== null && ariaLabel !== void 0 ? ariaLabel : [title, meta, showAction && action].filter(Boolean).join(', ');
    var classes = "flex w-full min-w-0 items-center gap-medium rounded-container border border-fg-disabled p-3 text-left".concat(interactive ? " cursor-pointer hover:bg-background-accent200 ".concat(stateTransition, " ").concat(focusRing) : '');
    var content = (<>
      {icon && (<span aria-hidden="true" className="flex shrink-0">
          <IconSlot icon={icon} className="size-5 text-fg-secondary"/>
        </span>)}
      <span className="flex min-w-0 flex-1 flex-col">
        {/* Block-level lines, so a static card's title and meta are read as two words, not run together */}
        <span className="truncate text-body1 text-fg-primary">{title}</span>
        {meta && <span className="truncate text-caption text-fg-secondary">{meta}</span>}
      </span>
      {showAction && <span className="shrink-0 text-body2 text-info-text">{action}</span>}
    </>);
    if (href !== undefined) {
        var isExternal = href.startsWith('http://') || href.startsWith('https://');
        var newTab = openInNewTab || isExternal;
        var props = __assign({ className: classes, 'aria-label': name, onClick: onLinkClick }, (newTab && { target: '_blank', rel: 'noopener noreferrer' }));
        if (newTab) {
            return <a href={href} {...props} ref={ref}>{content}</a>;
        }
        return <NextLink href={href} {...props} ref={ref}>{content}</NextLink>;
    }
    if (onClick) {
        return (<button ref={ref} type="button" className={classes} onClick={onClick} aria-label={name}>
        {content}
      </button>);
    }
    return <div className={classes}>{content}</div>;
});
export default SourceCard;
