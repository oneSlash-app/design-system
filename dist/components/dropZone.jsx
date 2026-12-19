'use client';
import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import Button from './button';
import { dropBox, dropIcon } from './sharedStyles';
import { checkFiles, useFileDrag } from '../internal/dropZone';
// A place to drop files, and a Button that opens the file chooser for everyone who does not drag (keyboard,
// touch, screen reader). The drop checks each file against `accept`, `maxBytes` and the count, then reports
// the good ones through `onFiles` and the bad ones, with a reason, through `onReject`. A drag over the page
// outside the zone does nothing. The highlight clears on drag leave, on drop and when the drag is cancelled.
export default function DropZone({ id, label, buttonLabel = 'Choose File', hint, accept, maxBytes, multiple = false, maxFiles, disabled = false, loading = false, size = 'large', onFiles, onReject, children, 'aria-describedby': describedBy, 'aria-invalid': invalid, status, }) {
    const inputRef = useRef(null);
    const [said, setSaid] = useState('');
    const labelId = `${id}-label`;
    const hintId = `${id}-hint`;
    const handle = (list) => {
        if (list.length === 0)
            return;
        const { accepted, rejected } = checkFiles(list, { accept, maxBytes, multiple, maxFiles });
        if (accepted.length > 0) {
            setSaid(accepted.length === 1 ? `${list[accepted[0]].name} added` : `${accepted.length} files added`);
        }
        else {
            setSaid(rejected.length === 1 ? 'File not added' : `${rejected.length} files not added`);
        }
        if (accepted.length > 0)
            onFiles(accepted.map((i) => list[i]));
        if (rejected.length > 0)
            onReject?.(rejected);
    };
    // While loading, a drop is taken from the page and ignored
    const { dragging, dropProps } = useFileDrag({ off: disabled, ignore: loading, onFiles: handle });
    const button = (<Button size="small" type="secondary" state={disabled ? 'disabled' : 'enabled'} loading={loading} label={buttonLabel} aria-describedby={[hint ? hintId : '', describedBy ?? ''].filter(Boolean).join(' ') || undefined} onClickButton={() => inputRef.current?.click()}/>);
    const input = (<input ref={inputRef} id={`${id}-input`} type="file" className="hidden" tabIndex={-1} aria-hidden="true" accept={accept && accept.length > 0 ? accept.join(',') : undefined} multiple={multiple} disabled={disabled} onChange={(e) => {
            const list = Array.from(e.target.files ?? []);
            // Reset, so choosing the same file again fires again
            e.target.value = '';
            handle(list);
        }}/>);
    // The drag border is the primary text color: the accent is 1.6:1 on the default light page and 2.3:1 on clay
    const live = (<span role="status" aria-live="polite" className="sr-only">
      {status ?? said}
    </span>);
    const border = dragging ? 'border-fg-primary' : size === 'compact' ? 'border-transparent' : 'border-misc-divider';
    if (size === 'compact') {
        return (<div id={id} role="group" aria-labelledby={labelId} aria-describedby={describedBy} aria-invalid={invalid} className={`flex flex-row flex-wrap items-center gap-3 rounded-control border-2 border-dashed p-2 ${dropBox(dragging)} ${border}`} {...dropProps}>
        {children}
        {button}
        <div className="flex flex-col">
          <span id={labelId} className={dragging ? 'text-body2 text-fg-primary' : 'sr-only'}>
            {dragging ? 'Drop to upload' : label}
          </span>
          {hint && (<span id={hintId} className="text-body2 text-fg-secondary">
              {hint}
            </span>)}
        </div>
        {input}
        {live}
      </div>);
    }
    return (<div id={id} role="group" aria-labelledby={labelId} aria-describedby={describedBy} aria-invalid={invalid} className={`flex flex-col items-center gap-2 rounded-control border-2 border-dashed px-4 py-6 text-center ${dropBox(dragging)} ${border}`} {...dropProps}>
      <Upload aria-hidden="true" className={`h-6 w-6 text-fg-secondary ${dropIcon(dragging)}`}/>
      <span id={labelId} className="text-subtitle1 text-fg-primary">
        {dragging ? 'Drop to upload' : label}
      </span>
      <span aria-hidden="true" className="text-body2 text-fg-secondary">
        or
      </span>
      {button}
      {hint && (<span id={hintId} className="text-body2 text-fg-secondary">
          {hint}
        </span>)}
      {input}
      {live}
    </div>);
}
