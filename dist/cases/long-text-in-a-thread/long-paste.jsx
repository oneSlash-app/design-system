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
import { useRef, useState } from 'react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import FileChip from '../../components/fileChip';
import Modal from '../../components/modal';
import CodeBlock from '../../components/codeBlock';
import Button from '../../components/button';
import VisuallyHidden from '../../components/visuallyHidden';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
// A paste of this many lines or more becomes a chip. A shorter paste goes into the field as usual.
var LONG_PASTE = 15;
var firstThread = [
    { id: 'm1', from: 'Ben Carter', at: '2026-11-16T14:31:00Z', text: 'Can someone paste the numbers from the finance export?' },
    { id: 'm2', from: 'Omar Reyes', at: '2026-11-16T14:36:00Z', text: 'Dana has the file.' },
];
// Made-up rows of an export: one heading line and 39 rows, 40 lines in all.
var teams = ['Design', 'Product', 'Support', 'Sales', 'Finance', 'Legal', 'People', 'Marketing', 'Data', 'Security', 'Platform', 'Mobile', 'Web'];
var months = ['Aug', 'Sep', 'Oct'];
var exportText = __spreadArray([
    'team,month,planned,spent'
], teams.flatMap(function (team, t) {
    return months.map(function (month, m) {
        var planned = 20000 + t * 1500;
        return "".concat(team, ",").concat(month, ",").concat(planned, ",").concat(Math.round(planned * (0.6 + ((t * 3 + m) % 5) * 0.08)));
    });
}), true).join('\n');
// The example opens with one pasted text waiting, as if Dana had just pasted the export.
var firstChips = [{ id: 'p1', number: 1, text: exportText, lines: exportText.split('\n').length }];
// A line break at the very end is not a line of its own.
var countLines = function (text) { return text.replace(/\r?\n$/, '').split(/\r?\n/).length; };
// The first chip is 'Pasted text'. A second one is 'Pasted text 2', so the two differ by name, and so do their remove buttons.
var nameOf = function (p) { return (p.number === 1 ? 'Pasted text' : "Pasted text ".concat(p.number)); };
var metaOf = function (p) { return "".concat(p.lines, " lines"); };
export default function LongTextInAThreadLongPaste() {
    var _a = useState(firstThread), thread = _a[0], setThread = _a[1];
    var _b = useState(''), text = _b[0], setText = _b[1];
    var _c = useState(firstChips), chips = _c[0], setChips = _c[1];
    // The pasted text that the Modal shows. It stays set while the Modal closes, so the Modal does not go empty.
    var _d = useState(null), viewed = _d[0], setViewed = _d[1];
    var _e = useState(false), viewing = _e[0], setViewing = _e[1];
    // What a screen reader hears when a paste becomes a chip.
    var _f = useState(''), said = _f[0], setSaid = _f[1];
    var made = useRef(firstChips.length);
    var field = useRef(null);
    // A long paste is taken from the field and becomes a chip. A short one is left to the browser.
    function paste(event) {
        var pasted = event.clipboardData.getData('text/plain');
        var lines = countLines(pasted);
        if (lines < LONG_PASTE)
            return;
        event.preventDefault();
        made.current += 1;
        var chip = { id: "p".concat(made.current), number: Math.max.apply(Math, __spreadArray([0], chips.map(function (c) { return c.number; }), false)) + 1, text: pasted, lines: lines };
        setChips(function (list) { return __spreadArray(__spreadArray([], list, true), [chip], false); });
        setSaid("".concat(nameOf(chip), " added, ").concat(metaOf(chip), "."));
    }
    // The chip that had focus is gone. Focus goes to the next chip, or to the one before when it was the last, or
    // to the message box when none is left. FileChip takes no ref, so the next chip is found by its name.
    function remove(id) {
        var _a, _b, _c, _d;
        var at = chips.findIndex(function (c) { return c.id === id; });
        var next = (_a = chips[at + 1]) !== null && _a !== void 0 ? _a : chips[at - 1];
        var nextChip = next && ((_c = (_b = field.current) === null || _b === void 0 ? void 0 : _b.parentElement) === null || _c === void 0 ? void 0 : _c.querySelector("button[aria-label=\"".concat(nameOf(next), ", ").concat(metaOf(next), "\"]")));
        (_d = (nextChip || field.current)) === null || _d === void 0 ? void 0 : _d.focus();
        setChips(function (list) { return list.filter(function (c) { return c.id !== id; }); });
        setSaid('');
    }
    function view(p) {
        setViewed(p);
        setViewing(true);
    }
    function send() {
        // A real app sends the message to the server here and shows it at once, with the pasted text attached.
        // If the send fails, the message waits in the thread with its chips, as the case 'Message that did not send' says.
        setThread(function (rows) { return __spreadArray(__spreadArray([], rows, true), [{ id: "m".concat(rows.length + 1), from: me, at: '2026-11-16T14:40:00Z', text: text.trim(), pasted: chips }], false); });
        setText('');
        setChips([]);
        setSaid('');
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Budget review</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map(function (m) { return (<Message key={m.id} aria-label={m.from} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" hourCycle="12" timeZone="UTC"/>} footer={m.pasted && m.pasted.length > 0 ? (<Cluster gap="small">
                    {m.pasted.map(function (p) { return (
                // A sent pasted text opens when its chip is pressed.
                <FileChip key={p.id} kind="TXT" name={nameOf(p)} meta={metaOf(p)} onClick={function () { return view(p); }}/>); })}
                  </Cluster>) : undefined}>
              {m.text && <Paragraph measure="none">{m.text}</Paragraph>}
            </Message>); })}
        </Stack>
        <Composer ref={field} id="long-text-in-a-thread-message" aria-label="Message" placeholder="Message the team" value={text} onChange={setText} onSubmit={send} onPaste={paste} 
    // A pasted text alone can be sent.
    canSubmit={text.trim() !== '' || chips.length > 0} above={chips.length > 0 ? (<Cluster gap="small">
                {chips.map(function (p) { return (
            // A press on the chip opens the text. The remove button is named for its chip: 'Remove Pasted text 2'.
            <FileChip key={p.id} kind="TXT" name={nameOf(p)} meta={metaOf(p)} onClick={function () { return view(p); }} onRemove={function () { return remove(p.id); }}/>); })}
              </Cluster>) : undefined}/>
        {/* A polite status, on the page before its text is set. */}
        <VisuallyHidden id="long-text-in-a-thread-status" role="status">{said}</VisuallyHidden>
      </Stack>
      {/* Closing the Modal gives focus back to the chip that opened it. */}
      <Modal isOpen={viewing} size="small" title={viewed ? nameOf(viewed) : undefined} secondTitle={viewed ? metaOf(viewed) : undefined} onClose={function () { return setViewing(false); }} actions={<Button size="small" type="tertiary" state="enabled" label="Close" onClickButton={function () { return setViewing(false); }}/>}>
        {viewed && <CodeBlock id="long-text-in-a-thread-pasted" label={nameOf(viewed)} code={viewed.text} maxRows={12} framed/>}
      </Modal>
    </Center>);
}
