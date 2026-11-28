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
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import { Center, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
var commands = [
    { name: 'plan', does: 'Ask the agent for a plan before it acts' },
    { name: 'summarize', does: 'Sum up this thread', argument: '[topic]' },
    { name: 'remind', does: 'Set a reminder for this thread', argument: '[time]' },
    { name: 'status', does: 'Show what the agent is working on' },
];
var listId = 'slash-command-list-commands';
// The list shows at most this many commands; typing more letters narrows it.
var MAX_MATCHES = 8;
var optionId = function (c) { return "slash-command-list-option-".concat(c.name); };
var firstThread = [
    { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The pricing page is live.' },
    { id: 'm2', from: 'Omar Reyes', at: new Date('2025-01-15T11:42:00Z'), text: 'I missed the morning. What did we decide?' },
];
// Opens with a / typed, so the list shows every command.
var firstText = '/';
// The word after a / at the start of the text before the caret, or null once there is a space or no /.
function commandQuery(before) {
    var match = before.match(/^\/(\S*)$/);
    return match ? match[1] : null;
}
// The query for where the caret is now.
function queryAtCaret(field) {
    var _a;
    return commandQuery(field.value.slice(0, (_a = field.selectionStart) !== null && _a !== void 0 ? _a : field.value.length));
}
var matches = function (query) { return commands.filter(function (c) { return c.name.startsWith(query.toLowerCase()); }).slice(0, MAX_MATCHES); };
export default function SlashCommandListInComposer() {
    var _a = useState(firstThread), thread = _a[0], setThread = _a[1];
    var _b = useState(firstText), text = _b[0], setText = _b[1];
    var _c = useState(commandQuery(firstText)), query = _c[0], setQuery = _c[1];
    var _d = useState(0), active = _d[0], setActive = _d[1];
    // Where the caret goes after a pick; the effect below puts it there once the new text is in the field.
    var _e = useState(null), caret = _e[0], setCaret = _e[1];
    var field = useRef(null);
    var results = query === null ? [] : matches(query);
    // No match: the list closes.
    var open = results.length > 0;
    // The field opens with the caret at the end, after the /.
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
        setQuery(commandQuery(value.slice(0, at)));
        setActive(0);
    }
    // The caret moved (an arrow key, a click, Home or End): the list follows the word at the caret, and
    // closes when the caret leaves it.
    function caretMoved(e) {
        var next = queryAtCaret(e.currentTarget);
        if (next === query)
            return;
        setQuery(next);
        setActive(0);
    }
    // Puts '/name ' in place of the '/word' before the caret and keeps the text after it. The caret goes
    // after the space, so the person can type the argument. Nothing runs yet.
    function pick(c) {
        var _a, _b;
        var at = (_b = (_a = field.current) === null || _a === void 0 ? void 0 : _a.selectionStart) !== null && _b !== void 0 ? _b : text.length;
        var insert = "/".concat(c.name, " ");
        // One space between the command and what follows, not two.
        var after = text.slice(at).replace(/^ /, '');
        setText(insert + after);
        setQuery(null);
        setCaret(insert.length);
    }
    // While the list is open it takes the arrows, Enter, Tab and Escape, so Enter picks instead of sending.
    function keyDown(e) {
        // An input method (Korean, Japanese, Chinese) uses Enter and the arrows while it composes: leave them to it.
        if (e.nativeEvent.isComposing || e.keyCode === 229)
            return;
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
        else if (e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) {
            // Check the word at the caret again before taking the key. If nothing matches now, the list
            // closes and the key does what it always does: Enter sends, Tab moves on. Shift+Tab is never a pick.
            var now = queryAtCaret(e.currentTarget);
            var found = now === null ? [] : matches(now);
            if (found.length === 0) {
                setQuery(null);
                return;
            }
            e.preventDefault();
            pick(found[now === query ? Math.min(active, found.length - 1) : 0]);
        }
        else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            setQuery(null);
        }
    }
    // A real app runs the command here. This one shows it in the thread.
    function send() {
        var value = text.trim();
        setThread(function (rows) { return __spreadArray(__spreadArray([], rows, true), [{ id: "m".concat(rows.length + 1), from: me, at: new Date(), text: value, command: value.startsWith('/') }], false); });
        setText('');
        setQuery(null);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map(function (m) { return (<Message key={m.id} aria-label={m.from} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>}>
              <Paragraph measure="none" mono={m.command}>{m.text}</Paragraph>
            </Message>); })}
        </Stack>
        <Composer ref={field} id="slash-command-list-message" aria-label="Message" placeholder="Message the team, or type / for commands" value={text} onChange={change} onSubmit={send} onKeyDown={keyDown} onSelect={caretMoved} 
    // A press on a row keeps focus in the field, so this runs only when focus leaves for good.
    onBlur={function () { return setQuery(null); }} 
    // Focus stays in the field; the field points at the list and at the highlighted row.
    role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={open ? listId : undefined} aria-activedescendant={open ? optionId(results[active]) : undefined} above={open ? (<Menu role="listbox" id={listId} aria-label="Commands" width={400}>
                {results.map(function (c, i) { return (<MenuItem key={c.name} id={optionId(c)} role="option" tabIndex={-1} isActive={i === active} aria-selected={i === active} size="small" iconName="SquareSlash" 
            // MenuItem has no mono label, so the command is plain text.
            label={"/".concat(c.name)} secondLabel={c.does} tag={c.argument ? { label: c.argument, variant: 'textOnly' } : undefined} onClick={function () { return pick(c); }}/>); })}
              </Menu>) : undefined}/>
      </Stack>
    </Center>);
}
