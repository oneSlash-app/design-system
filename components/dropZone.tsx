'use client';
import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import { Upload } from 'lucide-react';
import Button from './button';
import { checkFiles, type FileRejection } from '../internal/dropZone';

export type { FileRejection };

interface DropZoneProps {
  /** Prefix for the ids: the group is `<id>`, the file input `<id>-input`, the label `<id>-label`, the hint `<id>-hint`. */
  id: string;
  /** Names the group, and is the large zone's first line ('Drop a picture here'). In `compact` it is read by screen readers only. */
  label: string;
  /** The Button that opens the file chooser. Default 'Choose File'. */
  buttonLabel?: string;
  /** What is allowed, in words ('JPG, PNG or WebP, up to 5 MB'). Also describes the Button. */
  hint?: string;
  /** MIME types ('image/png'), wildcards ('image/*') or extensions ('.pdf') */
  accept?: string[];
  /** The largest file, in bytes */
  maxBytes?: number;
  /** Default `false`: one file at a time */
  multiple?: boolean;
  /** With `multiple`: the most files in one choice */
  maxFiles?: number;
  /** Ignores drops and disables the Button */
  disabled?: boolean;
  /**
   * While the caller saves what was chosen: the Button shows `loading` (it keeps its label and focus and is announced
   * busy) and ignores presses, and a drop is taken from the page and ignored. Unlike `disabled`, focus stays on the Button.
   */
  loading?: boolean;
  /** `large` is a dashed box with an icon; `compact` is a row for `children` (such as a picture), the Button and the hint. Default `large`. */
  size?: 'large' | 'compact';
  /** The files that passed, from a drop or from the file chooser */
  onFiles: (files: File[]) => void;
  /**
   * The files that did not pass, each with a reason: `type`, `size` or `count`. The zone shows no error itself:
   * turn the reasons into words and show them under the zone, for instance through `FormField`.
   */
  onReject?: (rejections: FileRejection[]) => void;
  /** In `compact`: shown before the Button, such as a `UserImage` */
  children?: ReactNode;
  /**
   * The id of the caller's error or help text (from `FormField`'s `aria-describedby`). It describes the group and the
   * Button, so the error is read with the control.
   */
  'aria-describedby'?: string;
  /** `true` while the caller shows an error (from `FormField`'s `aria-invalid`) */
  'aria-invalid'?: boolean;
  /**
   * What a screen reader hears after a drop or a choice, in a polite live line that is never drawn. Left out, the zone
   * says what it added ('dana.png added', '2 files added') or that files were not added. Pass the caller's own error
   * words so a rejection is announced as the caller wrote it; pass them again as the error changes.
   */
  status?: string;
}

const hasFiles = (e: React.DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes('Files');

// A place to drop files, and a Button that opens the file chooser for everyone who does not drag (keyboard,
// touch, screen reader). The drop checks each file against `accept`, `maxBytes` and the count, then reports
// the good ones through `onFiles` and the bad ones, with a reason, through `onReject`. A drag over the page
// outside the zone does nothing. The highlight clears on drag leave, on drop and when the drag is cancelled.
export default function DropZone({
  id,
  label,
  buttonLabel = 'Choose File',
  hint,
  accept,
  maxBytes,
  multiple = false,
  maxFiles,
  disabled = false,
  loading = false,
  size = 'large',
  onFiles,
  onReject,
  children,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  status,
}: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  // Entering a child fires dragenter before the parent's dragleave, so count them to keep the state steady
  const depth = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [said, setSaid] = useState('');
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;

  const stop = () => {
    depth.current = 0;
    setDragging(false);
  };

  // A drag cancelled with Escape, or dropped somewhere else, may not reach the zone: clear on the page's events
  useEffect(() => {
    if (!dragging) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stop();
    };
    window.addEventListener('drop', stop);
    window.addEventListener('dragend', stop);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('drop', stop);
      window.removeEventListener('dragend', stop);
      window.removeEventListener('keydown', onKey);
    };
  }, [dragging]);

  useEffect(() => {
    if (disabled || loading) stop();
  }, [disabled, loading]);

  const handle = (list: File[]) => {
    if (list.length === 0) return;
    const { accepted, rejected } = checkFiles(list, { accept, maxBytes, multiple, maxFiles });
    if (accepted.length > 0) {
      setSaid(accepted.length === 1 ? `${list[accepted[0]].name} added` : `${accepted.length} files added`);
    } else {
      setSaid(rejected.length === 1 ? 'File not added' : `${rejected.length} files not added`);
    }
    if (accepted.length > 0) onFiles(accepted.map((i) => list[i]));
    if (rejected.length > 0) onReject?.(rejected);
  };

  const onDragEnter = (e: React.DragEvent) => {
    if (disabled || !hasFiles(e)) return;
    e.preventDefault();
    if (loading) return;
    depth.current += 1;
    setDragging(true);
  };
  const onDragOver = (e: React.DragEvent) => {
    if (disabled || !hasFiles(e)) return;
    e.preventDefault();
  };
  const onDragLeave = (e: React.DragEvent) => {
    if (disabled || !hasFiles(e)) return;
    depth.current = Math.max(0, depth.current - 1);
    if (depth.current === 0) setDragging(false);
  };
  const onDrop = (e: React.DragEvent) => {
    if (disabled || !hasFiles(e)) return;
    // Taken from the page while loading, so the browser does not open the file, then ignored
    e.preventDefault();
    stop();
    if (loading) return;
    handle(Array.from(e.dataTransfer.files));
  };

  const dropProps = { onDragEnter, onDragOver, onDragLeave, onDrop };
  const button = (
    <Button
      size="small"
      type="secondary"
      state={disabled ? 'disabled' : 'enabled'}
      loading={loading}
      label={buttonLabel}
      aria-describedby={[hint ? hintId : '', describedBy ?? ''].filter(Boolean).join(' ') || undefined}
      onClickButton={() => inputRef.current?.click()}
    />
  );
  const input = (
    <input
      ref={inputRef}
      id={`${id}-input`}
      type="file"
      className="hidden"
      tabIndex={-1}
      aria-hidden="true"
      accept={accept && accept.length > 0 ? accept.join(',') : undefined}
      multiple={multiple}
      disabled={disabled}
      onChange={(e) => {
        const list = Array.from(e.target.files ?? []);
        // Reset, so choosing the same file again fires again
        e.target.value = '';
        handle(list);
      }}
    />
  );
  // The drag border is the primary text color: the accent is 1.6:1 on the default and clay light pages
  const live = (
    <span role="status" aria-live="polite" className="sr-only">
      {status ?? said}
    </span>
  );
  const border = dragging ? 'border-fg-primary' : size === 'compact' ? 'border-transparent' : 'border-misc-divider';

  if (size === 'compact') {
    return (
      <div
        id={id}
        role="group"
        aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-invalid={invalid}
        className={`flex flex-row flex-wrap items-center gap-3 rounded-control border-2 border-dashed p-2 ${border}`}
        {...dropProps}
      >
        {children}
        {button}
        <div className="flex flex-col">
          <span id={labelId} className={dragging ? 'text-body2 text-fg-primary' : 'sr-only'}>
            {dragging ? 'Drop to upload' : label}
          </span>
          {hint && (
            <span id={hintId} className="text-body2 text-fg-secondary">
              {hint}
            </span>
          )}
        </div>
        {input}
        {live}
      </div>
    );
  }

  return (
    <div
      id={id}
      role="group"
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-invalid={invalid}
      className={`flex flex-col items-center gap-2 rounded-control border-2 border-dashed px-4 py-6 text-center ${border}`}
      {...dropProps}
    >
      <Upload aria-hidden="true" className="h-6 w-6 text-fg-secondary" />
      <span id={labelId} className="text-subtitle1 text-fg-primary">
        {dragging ? 'Drop to upload' : label}
      </span>
      <span aria-hidden="true" className="text-body2 text-fg-secondary">
        or
      </span>
      {button}
      {hint && (
        <span id={hintId} className="text-body2 text-fg-secondary">
          {hint}
        </span>
      )}
      {input}
      {live}
    </div>
  );
}
