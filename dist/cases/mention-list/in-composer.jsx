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
import { Bot } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import { Center, Stack } from '../../components/layout';
// A real app reads these from the session and the workspace.
var me = 'Ben Carter';
// The agent comes first.
var members = [
    { id: 'acme-agent', name: 'Acme Agent', agent: true },
    { id: 'dana-lee', name: 'Dana Lee' },
    { id: 'daniel-kim', name: 'Daniel Kim' },
    { id: 'omar-haddad', name: 'Omar Haddad' },
    { id: 'priya-shah', name: 'Priya Shah' },
];
var listId = 'mention-list-suggestions';
var optionId = function (m) { return "mention-list-option-".concat(m.id); };
var firstThread = [
    { id: 'm1', from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'The pricing page is live.' },
    { id: 'm2', from: 'Omar Haddad', at: new Date('2025-01-15T11:42:00Z'), text: 'Who checks the links before we announce it?' },
];
// Opens with the person part-way through a mention, so the list shows.
var firstText = 'Can you check the links, @';
// The word after the @ that ends the text before the caret, or null when there is none.
function mentionQuery(before) {
    var match = before.match(/@(\w*)$/);
    return match ? match[1] : null;
}
// Names with a word that starts with what was typed. The person typing is left out.
function matches(query) {
    var q = query.toLowerCase();
    return members.filter(function (m) { return m.name !== me && m.name.toLowerCase().split(' ').some(function (w) { return w.startsWith(q); }); });
}
export default function MentionListInComposer() {
    var _a = useState(firstThread), thread = _a[0], setThread = _a[1];
    var _b = useState(firstText), text = _b[0], setText = _b[1];
    var _c = useState(mentionQuery(firstText)), query = _c[0], setQuery = _c[1];
    var _d = useState(0), active = _d[0], setActive = _d[1];
    // Where the caret goes after a pick; the effect below puts it there once the new text is in the field.
    var _e = useState(null), caret = _e[0], setCaret = _e[1];
    var field = useRef(null);
    var results = query === null ? [] : matches(query);
    // No match: the list closes.
    var open = results.length > 0;
    // The field opens with the caret at the end, after the @.
    useEffect(function () {
        var _a, _b, _c;
        var end = (_b = (_a = field.current) === null || _a === void 0 ? void 0 : _a.value.length) !== null && _b !== void 0 ? _b : 0;
        (_c = field.current) === null || _c === void 0 ? void 0 : _c.setSelectionRange(end, end);
    }, []);
    useEffect(function () {
        if (caret === null || !field.current)
            return;
        field.current.focus();
        field.current.setSelectionRange(caret, caret);
        setCaret(null);
    }, [caret]);
    function change(value) {
        var _a, _b;
        setText(value);
        var at = (_b = (_a = field.current) === null || _a === void 0 ? void 0 : _a.selectionStart) !== null && _b !== void 0 ? _b : value.length;
        setQuery(mentionQuery(value.slice(0, at)));
        setActive(0);
    }
    // Puts '@Name ' in place of the @ and the word typed so far, and the caret after the space.
    function pick(m) {
        var _a, _b;
        var at = (_b = (_a = field.current) === null || _a === void 0 ? void 0 : _a.selectionStart) !== null && _b !== void 0 ? _b : text.length;
        var before = text.slice(0, at);
        var start = before.lastIndexOf('@');
        if (start < 0)
            return;
        var inserted = "@".concat(m.name, " ");
        setText(before.slice(0, start) + inserted + text.slice(at));
        setQuery(null);
        setCaret(start + inserted.length);
    }
    // While the list is open it takes the arrows, Enter, Tab and Escape, so Enter picks instead of sending.
    function keyDown(e) {
        if (!open)
            return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive(function (i) { return Math.min(i + 1, results.length - 1); });
        }
        else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive(function (i) { return Math.max(i - 1, 0); });
        }
        else if (e.key === 'Enter' || e.key === 'Tab') {
            e.preventDefault();
            pick(results[active]);
        }
        else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            setQuery(null);
        }
    }
    function send() {
        // A real app sends the message to the server here and shows it at once.
        setThread(function (rows) { return __spreadArray(__spreadArray([], rows, true), [{ id: "m".concat(rows.length + 1), from: me, at: new Date(), text: text.trim() }], false); });
        setText('');
        setQuery(null);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map(function (m) { return (<Message key={m.id} aria-label={m.from} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>}>
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>); })}
        </Stack>
        <Composer ref={field} id="mention-list-message" aria-label="Message" placeholder="Message the team" value={text} onChange={change} onSubmit={send} onKeyDown={keyDown} 
    // Focus stays in the field; the field points at the list and at the highlighted row.
    role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={open ? listId : undefined} aria-activedescendant={open ? optionId(results[active]) : undefined} above={open ? (<Menu role="listbox" id={listId} aria-label="People and agents" width={280}>
                {results.map(function (m, i) { return (<MenuItem key={m.id} id={optionId(m)} role="option" tabIndex={-1} isActive={i === active} size="small" 
            // A person may have no picture, so the avatar goes in icon: UserImage shows the initial.
            icon={m.agent ? <UserImage userHandle={m.name} icon={Bot} size={20} decorative/> : <UserImage userHandle={m.name} size={20} decorative/>} label={m.name} tag={m.agent ? { label: 'Agent' } : undefined} onClick={function () { return pick(m); }}/>); })}
              </Menu>) : undefined}/>
      </Stack>
    </Center>);
}
