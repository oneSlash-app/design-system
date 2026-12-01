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
import React, { useEffect, useRef, useState } from 'react';
import NextLink from 'next/link';
import { AlertCircle, X } from 'lucide-react';
import IconButton from './iconButton';
import { LoadingSmall } from './loadingScreen';
import { focusRing, stateTransition } from './sharedStyles';
// A file attached to a message, waiting in the message box or already sent. One row, at most
// 28rem wide so a long name does not stretch it. The name part is the link or button; the remove
// button is its sibling, never inside it. With no `href` and no `onClick` the name is static text.
export default function FileChip(_a) {
    var name = _a.name, kind = _a.kind, thumbnail = _a.thumbnail, meta = _a.meta, _b = _a.state, state = _b === void 0 ? 'ready' : _b, onRemove = _a.onRemove, removeLabel = _a.removeLabel, href = _a.href, onClick = _a.onClick, _c = _a.openInNewTab, openInNewTab = _c === void 0 ? false : _c;
    var failed = state === 'failed';
    var interactive = href !== undefined || onClick !== undefined;
    var nameClasses = "flex min-w-0 flex-1 items-center gap-2 rounded-control text-left".concat(interactive ? " cursor-pointer ".concat(stateTransition, " ").concat(focusRing) : '');
    // The failure belongs to one URL: another URL starts over
    var _d = useState({ url: thumbnail, failed: false }), picture = _d[0], setPicture = _d[1];
    if (picture.url !== thumbnail)
        setPicture({ url: thumbnail, failed: false });
    var showPicture = Boolean(thumbnail) && !(picture.url === thumbnail && picture.failed);
    var pictureRef = useRef(null);
    // A picture that failed before React listened (server-rendered HTML) is complete with no pixels. Loading it
    // again reports the error; a good one with no natural size (an SVG with only a viewBox) just loads again.
    useEffect(function () {
        var img = pictureRef.current;
        if ((img === null || img === void 0 ? void 0 : img.complete) && img.naturalWidth === 0)
            img.src = img.src;
    }, [thumbnail]);
    var lead = state === 'uploading' ? (
    // The caller says "Uploading" in `meta`; the spinner's own "Loading" status is hidden.
    <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center text-fg-primary">
        <LoadingSmall size="tiny"/>
      </span>) : failed ? (<AlertCircle role="img" aria-label="Failed" className="size-6 shrink-0 p-1 text-error-text" strokeWidth={2}/>) : showPicture ? (<img key={thumbnail} ref={pictureRef} src={thumbnail} alt="" className="size-6 shrink-0 rounded-inline object-cover" onError={function () { return setPicture({ url: thumbnail, failed: true }); }}/>) : kind ? (<span aria-hidden="true" className="flex h-6 shrink-0 items-center rounded-inline bg-background-accent300 px-1.5 text-caption text-fg-primary">
        {kind}
      </span>) : null;
    var content = (<>
      {lead}
      <span className="truncate text-body2 text-fg-primary">{name}</span>
      {meta && <span className={"shrink-0 text-caption ".concat(failed ? 'text-error-text' : 'text-fg-secondary')}>{meta}</span>}
    </>);
    // A link or button is named in one string: the failed state first, then the name and the meta.
    // Static, the name and the meta are separate flex items, so they are read as separate words.
    var label = [failed && 'Failed', name, meta].filter(Boolean).join(', ');
    var main;
    if (href !== undefined) {
        var isExternal = href.startsWith('http://') || href.startsWith('https://');
        var newTab = openInNewTab || isExternal;
        var props = __assign({ className: "".concat(nameClasses, " hover:bg-background-accent200"), 'aria-label': label }, (newTab && { target: '_blank', rel: 'noopener noreferrer' }));
        main = newTab ? <a href={href} {...props}>{content}</a> : <NextLink href={href} {...props}>{content}</NextLink>;
    }
    else if (onClick) {
        main = (<button type="button" className={"".concat(nameClasses, " hover:bg-background-accent200")} onClick={onClick} aria-label={label}>
        {content}
      </button>);
    }
    else {
        main = <span className={nameClasses}>{content}</span>;
    }
    return (<div aria-busy={state === 'uploading' ? true : undefined} className={"inline-flex max-w-md items-center gap-1 rounded-control border px-2 py-1 ".concat(failed ? 'border-error-main' : 'border-fg-disabled')}>
      {main}
      {onRemove && (<IconButton color="iconOnly" state="enabled" size="small" icon={X} ariaLabel={removeLabel !== null && removeLabel !== void 0 ? removeLabel : "Remove ".concat(name)} onClick={onRemove}/>)}
    </div>);
}
