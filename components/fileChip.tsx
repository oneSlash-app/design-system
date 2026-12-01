'use client';
import React, { useEffect, useRef, useState } from 'react';
import NextLink from 'next/link';
import { AlertCircle, X } from 'lucide-react';
import IconButton from './iconButton';
import { LoadingSmall } from './loadingScreen';
import { focusRing, stateTransition } from './sharedStyles';

interface FileChipProps {
  /** One line; a longer name is cut at the end with an ellipsis */
  name: string;
  /** A short type label such as 'PDF', shown in a small tinted box before the name */
  kind?: string;
  /**
   * An image URL, default undefined. The picture is drawn small and cropped in a square, in place of `kind`.
   * The uploading and failed marks come first. If the picture does not load, `kind` shows again; a new URL
   * starts over. With an object URL, the caller makes it once, keeps it, and revokes it when done.
   * Accessibility: it is decorative (an empty `alt`), since `name` identifies the file, and the chip's name
   * does not change. It is not a preview: show an image people need to see some other way.
   */
  thumbnail?: string;
  /**
   * One line of secondary text: the size, or the status. An uploading or failed chip
   * does not announce its state in words, so put the words here ('Uploading', 'Upload failed').
   * A change of `state` is not announced either: when it matters, the caller announces it in a live region.
   */
  meta?: string;
  /** Default `ready`. `uploading` shows a spinner in place of `kind` and sets `aria-busy`; `failed` shows an alert icon and the error color. */
  state?: 'ready' | 'uploading' | 'failed';
  /**
   * Adds a remove button beside the name. A failed chip can still be removed. After it runs, the
   * caller moves focus: to the next chip, or to the message box when none is left.
   */
  onRemove?: () => void;
  /** Default `Remove <name>` */
  removeLabel?: string;
  /** Makes the name part a link. A path goes through `next/link`; an `http(s)://` URL is a plain `<a>`. */
  href?: string;
  /**
   * Makes the name part a button. Ignored when `href` is set: the link wins and `onClick` does not run.
   * A retry for a failed chip is the caller's: pass `onClick` that retries, and a `meta` such as 'Failed. Try again'.
   */
  onClick?: () => void;
  /** With `href`: open in a new tab. Another site (`http(s)://`) always opens in a new tab. */
  openInNewTab?: boolean;
}

// A file attached to a message, waiting in the message box or already sent. One row, at most
// 28rem wide so a long name does not stretch it. The name part is the link or button; the remove
// button is its sibling, never inside it. With no `href` and no `onClick` the name is static text.
export default function FileChip({
  name,
  kind,
  thumbnail,
  meta,
  state = 'ready',
  onRemove,
  removeLabel,
  href,
  onClick,
  openInNewTab = false,
}: FileChipProps) {
  const failed = state === 'failed';
  const interactive = href !== undefined || onClick !== undefined;
  const nameClasses = `flex min-w-0 flex-1 items-center gap-2 rounded-control text-left${
    interactive ? ` cursor-pointer ${stateTransition} ${focusRing}` : ''
  }`;

  // The failure belongs to one URL: another URL starts over
  const [picture, setPicture] = useState({ url: thumbnail, failed: false });
  if (picture.url !== thumbnail) setPicture({ url: thumbnail, failed: false });
  const showPicture = Boolean(thumbnail) && !(picture.url === thumbnail && picture.failed);
  const pictureRef = useRef<HTMLImageElement>(null);
  // A picture that failed before React listened (server-rendered HTML) is complete with no pixels. Loading it
  // again reports the error; a good one with no natural size (an SVG with only a viewBox) just loads again.
  useEffect(() => {
    const img = pictureRef.current;
    if (img?.complete && img.naturalWidth === 0) img.src = img.src;
  }, [thumbnail]);

  const lead =
    state === 'uploading' ? (
      // The caller says "Uploading" in `meta`; the spinner's own "Loading" status is hidden.
      <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center text-fg-primary">
        <LoadingSmall size="tiny" />
      </span>
    ) : failed ? (
      <AlertCircle role="img" aria-label="Failed" className="size-6 shrink-0 p-1 text-error-text" strokeWidth={2} />
    ) : showPicture ? (
      <img
        key={thumbnail}
        ref={pictureRef}
        src={thumbnail}
        alt=""
        className="size-6 shrink-0 rounded-inline object-cover"
        onError={() => setPicture({ url: thumbnail, failed: true })}
      />
    ) : kind ? (
      <span
        aria-hidden="true"
        className="flex h-6 shrink-0 items-center rounded-inline bg-background-accent300 px-1.5 text-caption text-fg-primary"
      >
        {kind}
      </span>
    ) : null;

  const content = (
    <>
      {lead}
      <span className="truncate text-body2 text-fg-primary">{name}</span>
      {meta && <span className={`shrink-0 text-caption ${failed ? 'text-error-text' : 'text-fg-secondary'}`}>{meta}</span>}
    </>
  );

  // A link or button is named in one string: the failed state first, then the name and the meta.
  // Static, the name and the meta are separate flex items, so they are read as separate words.
  const label = [failed && 'Failed', name, meta].filter(Boolean).join(', ');

  let main: React.JSX.Element;
  if (href !== undefined) {
    const isExternal = href.startsWith('http://') || href.startsWith('https://');
    const newTab = openInNewTab || isExternal;
    const props = {
      className: `${nameClasses} hover:bg-background-accent200`,
      'aria-label': label,
      ...(newTab && { target: '_blank', rel: 'noopener noreferrer' }),
    };
    main = newTab ? <a href={href} {...props}>{content}</a> : <NextLink href={href} {...props}>{content}</NextLink>;
  } else if (onClick) {
    main = (
      <button type="button" className={`${nameClasses} hover:bg-background-accent200`} onClick={onClick} aria-label={label}>
        {content}
      </button>
    );
  } else {
    main = <span className={nameClasses}>{content}</span>;
  }

  return (
    <div
      aria-busy={state === 'uploading' ? true : undefined}
      className={`inline-flex max-w-md items-center gap-1 rounded-control border px-2 py-1 ${failed ? 'border-error-main' : 'border-fg-disabled'}`}
    >
      {main}
      {onRemove && (
        <IconButton
          color="iconOnly"
          state="enabled"
          size="small"
          icon={X}
          ariaLabel={removeLabel ?? `Remove ${name}`}
          onClick={onRemove}
        />
      )}
    </div>
  );
}
