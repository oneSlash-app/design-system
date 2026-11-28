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
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import FileChip from '../../components/fileChip';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
var MAX_FILES = 5;
var firstThread = [
    { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'Can someone send the launch assets?' },
    { id: 'm2', from: 'Omar Haddad', at: new Date('2025-01-15T11:42:00Z'), text: 'Dana has the final versions.' },
];
// Opens with one file ready, one still uploading and one the server refused.
var firstFiles = [
    { id: 'f1', name: 'Launch brief.pdf', kind: 'PDF', size: '1.2 MB', state: 'ready' },
    { id: 'f2', name: 'Hero image.png', kind: 'PNG', size: '3.4 MB', state: 'uploading' },
    { id: 'f3', name: 'Product video.mov', kind: 'MOV', size: '48 MB', state: 'failed', error: 'Too large. The limit is 25 MB.' },
];
// What the attach button adds, in turn. A real app opens the file picker.
var sampleFiles = [
    { name: 'Press list.xlsx', kind: 'XLSX', size: '48 KB' },
    { name: 'Pricing sheet.pdf', kind: 'PDF', size: '320 KB' },
    { name: 'Logo.svg', kind: 'SVG', size: '12 KB' },
];
// Where a sent file opens. A real app links to the stored file.
var fileHref = function (name) { return "/files/".concat(name.toLowerCase().replace(/\s+/g, '-')); };
// The line that says why sending is blocked. The message box points at it with aria-describedby.
var blockedId = 'message-attachments-send-blocked';
var FIVE_MINUTES = 5 * 60 * 1000;
// A follow-on row: the same sender as the row above, less than 5 minutes later and on the same day.
function followsOn(rows, i) {
    var prev = rows[i - 1];
    return (!!prev &&
        prev.from === rows[i].from &&
        rows[i].at.getTime() - prev.at.getTime() < FIVE_MINUTES &&
        rows[i].at.toDateString() === prev.at.toDateString());
}
export default function MessageAttachmentsInComposer() {
    var _a = useState(firstThread), thread = _a[0], setThread = _a[1];
    var _b = useState(''), text = _b[0], setText = _b[1];
    var _c = useState(firstFiles), files = _c[0], setFiles = _c[1];
    var added = useRef(0);
    var timers = useRef([]);
    var field = useRef(null);
    // On unmount it stops every upload still running.
    useEffect(function () { return function () {
        timers.current.forEach(function (t) { return clearTimeout(t); });
        timers.current = [];
    }; }, []);
    var atLimit = files.length >= MAX_FILES;
    var uploading = files.some(function (f) { return f.state === 'uploading'; });
    var failed = files.find(function (f) { return f.state === 'failed'; });
    var blockedReason = failed ? "Remove ".concat(failed.name, " to send.") : uploading ? 'Wait for the upload to finish, then send.' : null;
    function attach() {
        if (atLimit)
            return;
        var sample = sampleFiles[added.current % sampleFiles.length];
        var id = "a".concat(added.current + 1);
        added.current += 1;
        setFiles(function (list) { return __spreadArray(__spreadArray([], list, true), [__assign(__assign({}, sample), { id: id, state: 'uploading' })], false); });
        // Stands in for the request to the server.
        timers.current.push(setTimeout(function () {
            setFiles(function (list) { return list.map(function (f) { return (f.id === id ? __assign(__assign({}, f), { state: 'ready' }) : f); }); });
        }, 1200));
    }
    // The chip that had focus is gone. A real app moves focus to the next chip, or to the message box when
    // none is left. FileChip does not pass a ref to its remove button, so this example always uses the message box.
    function remove(id) {
        var _a;
        setFiles(function (list) { return list.filter(function (f) { return f.id !== id; }); });
        (_a = field.current) === null || _a === void 0 ? void 0 : _a.focus();
    }
    // The Composer calls this only when canSubmit is true: no upload running, none failed.
    function send() {
        // A real app sends the message to the server here and shows it at once.
        setThread(function (rows) { return __spreadArray(__spreadArray([], rows, true), [{ id: "m".concat(rows.length + 1), from: me, at: new Date(), text: text.trim(), files: files }], false); });
        setText('');
        setFiles([]);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map(function (m, i) { return (<Message key={m.id} aria-label={m.from} compact={followsOn(thread, i)} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>} footer={m.files && m.files.length > 0 ? (<Cluster gap="small">
                    {m.files.map(function (f) { return (
                // A sent file opens when its chip is pressed.
                <FileChip key={f.id} name={f.name} kind={f.kind} meta={f.size} href={fileHref(f.name)} openInNewTab/>); })}
                  </Cluster>) : undefined}>
              {m.text && <Paragraph measure="none">{m.text}</Paragraph>}
            </Message>); })}
        </Stack>
        <Composer ref={field} id="message-attachments-message" aria-label="Message" placeholder="Message the team" value={text} onChange={setText} onSubmit={send} aria-describedby={blockedReason ? blockedId : undefined} 
    // Files alone can be sent, but not while one uploads or has failed.
    canSubmit={(text.trim() !== '' || files.length > 0) && !uploading && !failed} above={files.length > 0 ? (<Stack gap="small">
                <Cluster gap="small">
                  {files.map(function (f) { return (<FileChip key={f.id} name={f.name} kind={f.kind} state={f.state} meta={f.state === 'uploading' ? 'Uploading' : f.state === 'failed' ? f.error : f.size} onRemove={function () { return remove(f.id); }}/>); })}
                </Cluster>
                {/* A real app also says these in a polite live region when they change. */}
                {blockedReason && (<Paragraph id={blockedId} size="caption" tone="secondary" measure="none">{blockedReason}</Paragraph>)}
                {atLimit && (<Paragraph size="caption" tone="secondary" measure="none">{"You can attach up to ".concat(MAX_FILES, " files.")}</Paragraph>)}
              </Stack>) : undefined} tools={<Tooltip title="Attach files">
              <IconButton color="iconOnly" state={atLimit ? 'disabled' : 'enabled'} size="small" iconName="Paperclip" ariaLabel="Attach files" onClick={attach}/>
            </Tooltip>}/>
      </Stack>
    </Center>);
}
