'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import Button from './button';
import { checkFiles } from '../internal/dropZone';
var hasFiles = function (e) { var _a, _b; return Array.from((_b = (_a = e.dataTransfer) === null || _a === void 0 ? void 0 : _a.types) !== null && _b !== void 0 ? _b : []).includes('Files'); };
// A place to drop files, and a Button that opens the file chooser for everyone who does not drag (keyboard,
// touch, screen reader). The drop checks each file against `accept`, `maxBytes` and the count, then reports
// the good ones through `onFiles` and the bad ones, with a reason, through `onReject`. A drag over the page
// outside the zone does nothing. The highlight clears on drag leave, on drop and when the drag is cancelled.
export default function DropZone(_a) {
    var id = _a.id, label = _a.label, _b = _a.buttonLabel, buttonLabel = _b === void 0 ? 'Choose File' : _b, hint = _a.hint, accept = _a.accept, maxBytes = _a.maxBytes, _c = _a.multiple, multiple = _c === void 0 ? false : _c, maxFiles = _a.maxFiles, _d = _a.disabled, disabled = _d === void 0 ? false : _d, _e = _a.loading, loading = _e === void 0 ? false : _e, _f = _a.size, size = _f === void 0 ? 'large' : _f, onFiles = _a.onFiles, onReject = _a.onReject, children = _a.children, describedBy = _a["aria-describedby"], invalid = _a["aria-invalid"], status = _a.status;
    var inputRef = useRef(null);
    // Entering a child fires dragenter before the parent's dragleave, so count them to keep the state steady
    var depth = useRef(0);
    var _g = useState(false), dragging = _g[0], setDragging = _g[1];
    var _h = useState(''), said = _h[0], setSaid = _h[1];
    var labelId = "".concat(id, "-label");
    var hintId = "".concat(id, "-hint");
    var stop = function () {
        depth.current = 0;
        setDragging(false);
    };
    // A drag cancelled with Escape, or dropped somewhere else, may not reach the zone: clear on the page's events
    useEffect(function () {
        if (!dragging)
            return;
        var onKey = function (e) {
            if (e.key === 'Escape')
                stop();
        };
        window.addEventListener('drop', stop);
        window.addEventListener('dragend', stop);
        window.addEventListener('keydown', onKey);
        return function () {
            window.removeEventListener('drop', stop);
            window.removeEventListener('dragend', stop);
            window.removeEventListener('keydown', onKey);
        };
    }, [dragging]);
    useEffect(function () {
        if (disabled || loading)
            stop();
    }, [disabled, loading]);
    var handle = function (list) {
        if (list.length === 0)
            return;
        var _a = checkFiles(list, { accept: accept, maxBytes: maxBytes, multiple: multiple, maxFiles: maxFiles }), accepted = _a.accepted, rejected = _a.rejected;
        if (accepted.length > 0) {
            setSaid(accepted.length === 1 ? "".concat(list[accepted[0]].name, " added") : "".concat(accepted.length, " files added"));
        }
        else {
            setSaid(rejected.length === 1 ? 'File not added' : "".concat(rejected.length, " files not added"));
        }
        if (accepted.length > 0)
            onFiles(accepted.map(function (i) { return list[i]; }));
        if (rejected.length > 0)
            onReject === null || onReject === void 0 ? void 0 : onReject(rejected);
    };
    var onDragEnter = function (e) {
        if (disabled || !hasFiles(e))
            return;
        e.preventDefault();
        if (loading)
            return;
        depth.current += 1;
        setDragging(true);
    };
    var onDragOver = function (e) {
        if (disabled || !hasFiles(e))
            return;
        e.preventDefault();
    };
    var onDragLeave = function (e) {
        if (disabled || !hasFiles(e))
            return;
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0)
            setDragging(false);
    };
    var onDrop = function (e) {
        if (disabled || !hasFiles(e))
            return;
        // Taken from the page while loading, so the browser does not open the file, then ignored
        e.preventDefault();
        stop();
        if (loading)
            return;
        handle(Array.from(e.dataTransfer.files));
    };
    var dropProps = { onDragEnter: onDragEnter, onDragOver: onDragOver, onDragLeave: onDragLeave, onDrop: onDrop };
    var button = (<Button size="small" type="secondary" state={disabled ? 'disabled' : 'enabled'} loading={loading} label={buttonLabel} aria-describedby={[hint ? hintId : '', describedBy !== null && describedBy !== void 0 ? describedBy : ''].filter(Boolean).join(' ') || undefined} onClickButton={function () { var _a; return (_a = inputRef.current) === null || _a === void 0 ? void 0 : _a.click(); }}/>);
    var input = (<input ref={inputRef} id={"".concat(id, "-input")} type="file" className="hidden" tabIndex={-1} aria-hidden="true" accept={accept && accept.length > 0 ? accept.join(',') : undefined} multiple={multiple} disabled={disabled} onChange={function (e) {
            var _a;
            var list = Array.from((_a = e.target.files) !== null && _a !== void 0 ? _a : []);
            // Reset, so choosing the same file again fires again
            e.target.value = '';
            handle(list);
        }}/>);
    // The drag border is the primary text color: the accent is 1.6:1 on the default and clay light pages
    var live = (<span role="status" aria-live="polite" className="sr-only">
      {status !== null && status !== void 0 ? status : said}
    </span>);
    var border = dragging ? 'border-fg-primary' : size === 'compact' ? 'border-transparent' : 'border-misc-divider';
    if (size === 'compact') {
        return (<div id={id} role="group" aria-labelledby={labelId} aria-describedby={describedBy} aria-invalid={invalid} className={"flex flex-row flex-wrap items-center gap-3 rounded-control border-2 border-dashed p-2 ".concat(border)} {...dropProps}>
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
    return (<div id={id} role="group" aria-labelledby={labelId} aria-describedby={describedBy} aria-invalid={invalid} className={"flex flex-col items-center gap-2 rounded-control border-2 border-dashed px-4 py-6 text-center ".concat(border)} {...dropProps}>
      <Upload aria-hidden="true" className="h-6 w-6 text-fg-secondary"/>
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
