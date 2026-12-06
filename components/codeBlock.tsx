'use client';
import React, { useEffect, useRef, useState } from 'react';
import { copyText } from '../internal/copyField';
import Button from './button';
import { focusRing } from './sharedStyles';

interface CodeBlockProps {
  /** The text, exactly as it is copied. Line breaks stay. */
  code: string;
  /** Visible above the code ('Install command', 'button.tsx'); it names the scroll region and the Copy button */
  label: string;
  /** Shown beside the label for the reader ('tsx', 'bash'). It does not color the code. */
  language?: string;
  /** Wrap long lines instead of scrolling them sideways. Default false. */
  wrap?: boolean;
  /**
   * The most lines the code is tall; the rest scrolls inside the code, in the same named region a keyboard can focus.
   * Copy still copies the whole text. Default none: the code is as tall as its text.
   */
  maxRows?: number;
  /** The button's words. Defaults to "Copy". */
  copyLabel?: string;
  /** The button's words for 2 seconds after the text is on the clipboard. Defaults to "Copied". */
  copiedLabel?: string;
  /**
   * Draws a 1px divider line around the code. Default false. Use it where the code sits on a surface close to its
   * own, such as a panel or a Modal, so the code still reads as its own box.
   */
  framed?: boolean;
  /** Prefixes the ids of the code and the line shown when copying is blocked */
  id: string;
}

/**
 * Code in a figure: a visible label, a Copy button at the end of the label row, and the code on the panel
 * surface. A long line scrolls inside the code, a named region a keyboard can focus and scroll; the page never
 * does. "Copied" shows only after the browser accepted the text; otherwise a line says to copy by hand.
 * With `wrap` the block is still a Tab stop, so use `wrap` only for short blocks, or give a long one `maxRows`.
 * No highlighting and no line numbers. One line to paste is a `CopyField`.
 */
export default function CodeBlock({
  code,
  label,
  language,
  wrap = false,
  maxRows,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  framed = false,
  id,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const handleCopy = async () => {
    // The clipboard is read here, never during render
    const ok = await copyText(typeof navigator === 'undefined' ? undefined : navigator.clipboard, code);
    if (!mounted.current) return;
    clearTimeout(timer.current);
    setBlocked(!ok);
    setCopied(ok);
    if (ok) timer.current = setTimeout(() => setCopied(false), 2000);
  };

  const blockedId = `${id}-blocked`;

  return (
    <figure className="m-0 grid w-full min-w-0 max-w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1">
      <figcaption className="min-w-0 break-words text-caption text-fg-secondary">
        {label}
        {language && <span className="ml-2 text-caption text-fg-secondary">{language}</span>}
      </figcaption>
      <div className="flex-shrink-0">
        <Button
          size="small"
          type="tertiary"
          state="enabled"
          label={copied ? copiedLabel : copyLabel}
          aria-label={`${copied ? copiedLabel : copyLabel} ${label}`}
          aria-describedby={blocked ? blockedId : undefined}
          onClickButton={handleCopy}
        />
      </div>
      <pre
        id={`${id}-code`}
        tabIndex={0}
        role="region"
        aria-label={label}
        // The height of that many lines plus the p-medium above and below them
        style={maxRows ? { maxHeight: `calc(${maxRows}lh + 2 * var(--os-spacing-medium))` } : undefined}
        className={`col-span-2 m-0 max-w-full ${maxRows ? 'overflow-auto' : 'overflow-x-auto'} rounded-control bg-background-panel ${framed ? 'border border-misc-divider ' : ''}p-medium font-mono text-body2 text-fg-primary ${
          wrap ? 'whitespace-pre-wrap break-words' : ''
        } ${focusRing}`}
      >
        <code>{code}</code>
      </pre>
      {blocked && (
        <p id={blockedId} role="alert" className="col-span-2 text-error-text text-body2">
          Copying is blocked here. Select the text and copy it.
        </p>
      )}
      <span role="status" className="sr-only col-span-2">
        {copied ? copiedLabel : ''}
      </span>
    </figure>
  );
}

export { CodeBlock };
