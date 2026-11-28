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
import React from 'react';
import NextLink from 'next/link';
import IconSlot from './iconSlot';
import { focusRing, stateTransition } from './sharedStyles';
// The card for one thing an agent read or made. With `href` or `onClick` it is a link or a
// button with a hover look and a focus ring; with neither it is plain static text: no role,
// no hover, no pointer. It fills the width of its parent, so a Grid cell gives it its size.
// Like Link, it only sets new-tab attributes and shows no extra icon.
export default function SourceCard(_a) {
    var icon = _a.icon, title = _a.title, meta = _a.meta, href = _a.href, onClick = _a.onClick, action = _a.action, _b = _a.openInNewTab, openInNewTab = _b === void 0 ? false : _b, ariaLabel = _a["aria-label"];
    var interactive = href !== undefined || onClick !== undefined;
    var showAction = interactive && !!action;
    var classes = "flex w-full min-w-0 items-center gap-medium rounded-container border border-fg-disabled p-3 text-left".concat(interactive ? " cursor-pointer hover:bg-background-accent200 ".concat(stateTransition, " ").concat(focusRing) : '');
    var content = (<>
      {icon && (<span aria-hidden="true" className="flex shrink-0">
          <IconSlot icon={icon} className="size-5 text-fg-secondary"/>
        </span>)}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-body1 text-fg-primary">
          {title}
          {(meta || showAction) && <span className="sr-only">,</span>}
        </span>
        {meta && (<span className="truncate text-caption text-fg-secondary">
            {meta}
            {showAction && <span className="sr-only">,</span>}
          </span>)}
      </span>
      {showAction && <span className="shrink-0 text-body2 text-info-text">{action}</span>}
    </>);
    if (href !== undefined) {
        var isExternal = href.startsWith('http://') || href.startsWith('https://');
        var newTab = openInNewTab || isExternal;
        var props = __assign({ className: classes, 'aria-label': ariaLabel }, (newTab && { target: '_blank', rel: 'noopener noreferrer' }));
        if (newTab) {
            return <a href={href} {...props}>{content}</a>;
        }
        return <NextLink href={href} {...props}>{content}</NextLink>;
    }
    if (onClick) {
        return (<button type="button" className={classes} onClick={onClick} aria-label={ariaLabel}>
        {content}
      </button>);
    }
    return <div className={classes}>{content}</div>;
}
