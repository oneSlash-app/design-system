'use client';
import React, { useEffect, useRef, useState } from 'react';
import NextLink from 'next/link';
import { AlertCircle, X } from 'lucide-react';
import IconButton from './iconButton';
import { LoadingSmall } from './loadingScreen';
import { focusRing, stateTransition } from './sharedStyles';
// A file attached to a message, waiting in the message box or already sent. One row, at most
// 28rem wide so a long name does not stretch it. The name part is the link or button; the remove
// button is its sibling, never inside it. With no `href` and no `onClick` the name is static text.
export default function FileChip({ name, kind, thumbnail, meta, state = 'ready', onRemove, removeLabel, href, onClick, openInNewTab = false, }) {
    const failed = state === 'failed';
    const interactive = href !== undefined || onClick !== undefined;
    const nameClasses = `flex min-w-0 flex-1 items-center gap-2 rounded-control text-left${interactive ? ` cursor-pointer ${stateTransition} ${focusRing}` : ''}`;
    // The failure belongs to one URL: another URL starts over
    const [picture, setPicture] = useState({ url: thumbnail, failed: false });
    if (picture.url !== thumbnail)
        setPicture({ url: thumbnail, failed: false });
    const showPicture = Boolean(thumbnail) && !(picture.url === thumbnail && picture.failed);
    const pictureRef = useRef(null);
    // A picture that failed before React listened (server-rendered HTML) is complete with no pixels. Loading it
    // again reports the error; a good one with no natural size (an SVG with only a viewBox) just loads again.
    useEffect(() => {
        const img = pictureRef.current;
        if (img?.complete && img.naturalWidth === 0)
            img.src = img.src;
    }, [thumbnail]);
    const lead = state === 'uploading' ? (
    // The caller says "Uploading" in `meta`; the spinner's own "Loading" status is hidden.
    <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center text-fg-primary">
        <LoadingSmall size="tiny"/>
      </span>) : failed ? (<AlertCircle role="img" aria-label="Failed" className="size-6 shrink-0 p-1 text-error-text" strokeWidth={2}/>) : showPicture ? (<img key={thumbnail} ref={pictureRef} src={thumbnail} alt="" className="size-6 shrink-0 rounded-inline object-cover" onError={() => setPicture({ url: thumbnail, failed: true })}/>) : kind ? (<span aria-hidden="true" className="flex h-6 shrink-0 items-center rounded-inline bg-background-accent300 px-1.5 text-caption text-fg-primary">
        {kind}
      </span>) : null;
    const content = (<>
      {lead}
      <span className="truncate text-body2 text-fg-primary">{name}</span>
      {meta && <span className={`shrink-0 text-caption ${failed ? 'text-error-text' : 'text-fg-secondary'}`}>{meta}</span>}
    </>);
    // A link or button is named in one string: the failed state first, then the name and the meta.
    // Static, the name and the meta are separate flex items, so they are read as separate words.
    const label = [failed && 'Failed', name, meta].filter(Boolean).join(', ');
    let main;
    if (href !== undefined) {
        const isExternal = href.startsWith('http://') || href.startsWith('https://');
        const newTab = openInNewTab || isExternal;
        const props = {
            className: `${nameClasses} hover:bg-background-accent200`,
            'aria-label': label,
            ...(newTab && { target: '_blank', rel: 'noopener noreferrer' }),
        };
        main = newTab ? <a href={href} {...props}>{content}</a> : <NextLink href={href} {...props}>{content}</NextLink>;
    }
    else if (onClick) {
        main = (<button type="button" className={`${nameClasses} hover:bg-background-accent200`} onClick={onClick} aria-label={label}>
        {content}
      </button>);
    }
    else {
        main = <span className={nameClasses}>{content}</span>;
    }
    return (<div aria-busy={state === 'uploading' ? true : undefined} className={`inline-flex max-w-md items-center gap-1 rounded-control border px-2 py-1 ${failed ? 'border-error-main' : 'border-fg-disabled'}`}>
      {main}
      {onRemove && (<IconButton color="iconOnly" state="enabled" size="small" icon={X} ariaLabel={removeLabel ?? `Remove ${name}`} onClick={onRemove}/>)}
    </div>);
}
