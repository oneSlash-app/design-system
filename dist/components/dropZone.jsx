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
export default function DropZone(_a) {
    var id = _a.id, label = _a.label, _b = _a.buttonLabel, buttonLabel = _b === void 0 ? 'Choose File' : _b, hint = _a.hint, accept = _a.accept, maxBytes = _a.maxBytes, _c = _a.multiple, multiple = _c === void 0 ? false : _c, maxFiles = _a.maxFiles, _d = _a.disabled, disabled = _d === void 0 ? false : _d, _e = _a.loading, loading = _e === void 0 ? false : _e, _f = _a.size, size = _f === void 0 ? 'large' : _f, onFiles = _a.onFiles, onReject = _a.onReject, children = _a.children, describedBy = _a["aria-describedby"], invalid = _a["aria-invalid"], status = _a.status;
    var inputRef = useRef(null);
    var _g = useState(''), said = _g[0], setSaid = _g[1];
    var labelId = "".concat(id, "-label");
    var hintId = "".concat(id, "-hint");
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
    // While loading, a drop is taken from the page and ignored
    var _h = useFileDrag({ off: disabled, ignore: loading, onFiles: handle }), dragging = _h.dragging, dropProps = _h.dropProps;
    var button = (<Button size="small" type="secondary" state={disabled ? 'disabled' : 'enabled'} loading={loading} label={buttonLabel} aria-describedby={[hint ? hintId : '', describedBy !== null && describedBy !== void 0 ? describedBy : ''].filter(Boolean).join(' ') || undefined} onClickButton={function () { var _a; return (_a = inputRef.current) === null || _a === void 0 ? void 0 : _a.click(); }}/>);
    var input = (<input ref={inputRef} id={"".concat(id, "-input")} type="file" className="hidden" tabIndex={-1} aria-hidden="true" accept={accept && accept.length > 0 ? accept.join(',') : undefined} multiple={multiple} disabled={disabled} onChange={function (e) {
            var _a;
            var list = Array.from((_a = e.target.files) !== null && _a !== void 0 ? _a : []);
            // Reset, so choosing the same file again fires again
            e.target.value = '';
            handle(list);
        }}/>);
    // The drag border is the primary text color: the accent is 1.6:1 on the default light page and 2.3:1 on clay
    var live = (<span role="status" aria-live="polite" className="sr-only">
      {status !== null && status !== void 0 ? status : said}
    </span>);
    var border = dragging ? 'border-fg-primary' : size === 'compact' ? 'border-transparent' : 'border-misc-divider';
    if (size === 'compact') {
        return (<div id={id} role="group" aria-labelledby={labelId} aria-describedby={describedBy} aria-invalid={invalid} className={"flex flex-row flex-wrap items-center gap-3 rounded-control border-2 border-dashed p-2 ".concat(dropBox(dragging), " ").concat(border)} {...dropProps}>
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
    return (<div id={id} role="group" aria-labelledby={labelId} aria-describedby={describedBy} aria-invalid={invalid} className={"flex flex-col items-center gap-2 rounded-control border-2 border-dashed px-4 py-6 text-center ".concat(dropBox(dragging), " ").concat(border)} {...dropProps}>
      <Upload aria-hidden="true" className={"h-6 w-6 text-fg-secondary ".concat(dropIcon(dragging))}/>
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
