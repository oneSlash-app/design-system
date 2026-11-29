'use client';
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Form from '../../components/form';
import FormField from '../../components/formField';
import DropZone from '../../components/dropZone';
import FileChip from '../../components/fileChip';
import Button from '../../components/button';
import { formatBytes } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';
var maxFiles = 5;
// 10 MB as formatBytes counts it (base 1024), so the words and the check agree
var maxBytes = 10 * 1024 * 1024;
// Two receipts saved earlier. A real app loads them with the request.
var savedFiles = [
    { id: 'f1', name: 'Hotel receipt.pdf', size: 248000 },
    { id: 'f2', name: 'Taxi receipt.png', size: 1820000 },
];
var kindOf = function (name) { var _a; return ((_a = name.split('.').pop()) !== null && _a !== void 0 ? _a : '').toUpperCase(); };
// The zone reports reasons. The words are this page's, one line per file, shown under the zone,
// with the limit line when the same choice also had more files than the list has room for.
function say(rejections, limit) {
    return rejections
        .map(function (r) {
        return r.reason === 'type'
            ? "".concat(r.name, " is not a PDF, PNG or JPG file.")
            : r.reason === 'size'
                ? "".concat(r.name, " is over ").concat(formatBytes(maxBytes), ".")
                : "Add up to ".concat(maxFiles, " files.");
    })
        .concat(limit ? [limit] : [])
        .filter(function (line, i, all) { return all.indexOf(line) === i; })
        .join(' ');
}
export default function FileUploadFiles() {
    var _a = useState(savedFiles), files = _a[0], setFiles = _a[1];
    var _b = useState(savedFiles), saved = _b[0], setSaved = _b[1];
    var _c = useState(''), error = _c[0], setError = _c[1];
    var _d = useState(false), saving = _d[0], setSaving = _d[1];
    var _e = useState(false), justSaved = _e[0], setJustSaved = _e[1];
    var timers = useRef([]);
    var savedTimer = useRef();
    // Gives each chosen file its own id, so two files with one name are two rows.
    var count = useRef(0);
    // The limit line from the choice being handled. The zone calls onFiles, then onReject, for one choice,
    // so onReject can keep it beside the reasons. It is cleared once that choice is done.
    var limitLine = useRef('');
    // Stops the request and the 'Saved' if the example goes away before they end.
    useEffect(function () { return function () {
        timers.current.forEach(clearTimeout);
        clearTimeout(savedTimer.current);
    }; }, []);
    // The list holds five at most. The zone checks one choice; the page checks the list.
    function handleFiles(chosen) {
        var room = maxFiles - files.length;
        var added = chosen.slice(0, Math.max(0, room)).map(function (file) {
            count.current += 1;
            return { id: "new-".concat(count.current), name: file.name, size: file.size };
        });
        setFiles(function (list) { return __spreadArray(__spreadArray([], list, true), added, true); });
        limitLine.current = chosen.length > room ? "Add up to ".concat(maxFiles, " files.") : '';
        Promise.resolve().then(function () { limitLine.current = ''; });
        setError(limitLine.current);
        setJustSaved(false);
    }
    function handleRemove(id) {
        if (saving)
            return;
        setFiles(function (list) { return list.filter(function (f) { return f.id !== id; }); });
        setError('');
        setJustSaved(false);
    }
    // The list is a group with one Save Button: 'Saved' shows for 2 seconds, and the Button is disabled while nothing changed.
    function handleSave() {
        if (saving)
            return;
        setSaving(true);
        setError('');
        // Stands in for the upload and the request to the server.
        timers.current.push(setTimeout(function () {
            setSaving(false);
            setSaved(files);
            setJustSaved(true);
            clearTimeout(savedTimer.current);
            savedTimer.current = setTimeout(function () { return setJustSaved(false); }, 2000);
        }, 1200));
    }
    var changed = files.length !== saved.length || files.some(function (f, i) { return f.id !== saved[i].id; });
    return (<Center width="form">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Expense report</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Add the receipts for your trip on Nov 12, 2026.</Paragraph>
        </Stack>
        <Form aria-label="Receipts" gap="large" onSubmit={handleSave}>
          <FormField id="file-upload-files" label="Receipts" error={error}>
            {function (f) { return (<DropZone id={f.id} label="Drop receipts here" buttonLabel="Choose Files" hint={"PDF, PNG or JPG, up to ".concat(formatBytes(maxBytes), " each. Add up to ").concat(maxFiles, " files.")} accept={['application/pdf', 'image/png', 'image/jpeg']} maxBytes={maxBytes} multiple maxFiles={maxFiles} disabled={saving} aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} status={error || undefined} onFiles={handleFiles} onReject={function (rejections) { return setError(say(rejections, limitLine.current)); }}/>); }}
          </FormField>
          {files.length > 0 && (<Stack gap="small" align="start">
              {files.map(function (file) { return (<FileChip key={file.id} name={file.name} kind={kindOf(file.name)} meta={formatBytes(file.size)} onRemove={function () { return handleRemove(file.id); }}/>); })}
            </Stack>)}
          <Cluster>
            <Button size="medium" type="primary" state={changed || saving ? 'enabled' : 'disabled'} label={justSaved ? 'Saved' : 'Save'} htmlType="submit" loading={saving}/>
          </Cluster>
        </Form>
      </Stack>
    </Center>);
}
