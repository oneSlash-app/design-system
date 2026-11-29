'use client';
import React, { useEffect, useRef, useState } from 'react';
import { copyText } from '../internal/copyField';
import Button from './button';
import TextField from './textField';

interface CopyFieldProps {
  id: string;
  label: string;
  value: string;
  /** The button's words. Defaults to "Copy". */
  copyLabel?: string;
  /** The button's words for 2 seconds after the text is on the clipboard. Defaults to "Copied". */
  copiedLabel?: string;
  /** A monospace font, for keys and addresses */
  mono?: boolean;
  /** `once` adds the line "Copy it now. You will not see it again." under the field, for a secret shown a single time */
  reveal?: 'once';
}

/**
 * A read-only field with a button at its right that copies its text. "Copied" shows only after the
 * browser accepted the text; when it refuses or has no clipboard, a line says to copy by hand.
 */
export default function CopyField({
  id,
  label,
  value,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  mono = false,
  reveal,
}: CopyFieldProps) {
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
    const ok = await copyText(typeof navigator === 'undefined' ? undefined : navigator.clipboard, value);
    if (!mounted.current) return;
    clearTimeout(timer.current);
    setBlocked(!ok);
    setCopied(ok);
    if (ok) timer.current = setTimeout(() => setCopied(false), 2000);
  };

  const revealId = `${id}-reveal`;
  const blockedId = `${id}-blocked`;
  const describedBy = [reveal ? revealId : '', blocked ? blockedId : ''].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col w-full">
      <div className={`flex items-end gap-2${mono ? ' [&_input]:font-mono' : ''}`}>
        <TextField
          id={id}
          label={label}
          value={value}
          readOnly
          onChange={() => {}}
          onFocus={(e) => e.target.select()}
          aria-describedby={describedBy}
        />
        <div className="flex-shrink-0">
          <Button
            size="medium"
            type="secondary"
            state="enabled"
            label={copied ? copiedLabel : copyLabel}
            aria-label={`${copied ? copiedLabel : copyLabel} ${label}`}
            onClickButton={handleCopy}
          />
        </div>
      </div>
      {reveal && (
        <p id={revealId} className="mt-1 text-fg-secondary text-body2">
          Copy it now. You will not see it again.
        </p>
      )}
      {blocked && (
        <p id={blockedId} role="alert" className="mt-1 text-error-text text-body2">
          Copying is blocked here. Select the text and copy it.
        </p>
      )}
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ''}
      </span>
    </div>
  );
}

export { CopyField };
