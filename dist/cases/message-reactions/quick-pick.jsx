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
import Tag from '../../components/tag';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Ben Carter';
// The six emoji people use most, each named in words. ODS has no full emoji picker yet.
var quickEmoji = [
    { emoji: '👍', name: 'Thumbs up' },
    { emoji: '❤️', name: 'Heart' },
    { emoji: '😂', name: 'Tears of joy' },
    { emoji: '🎉', name: 'Party popper' },
    { emoji: '👀', name: 'Eyes' },
    { emoji: '🚀', name: 'Rocket' },
];
var emojiName = function (emoji) { var _a, _b; return (_b = (_a = quickEmoji.find(function (q) { return q.emoji === emoji; })) === null || _a === void 0 ? void 0 : _a.name) !== null && _b !== void 0 ? _b : emoji; };
var firstThread = [
    {
        id: 'm1',
        from: 'Dana Lee',
        at: new Date('2025-01-15T11:40:00Z'),
        text: 'The pricing page is live.',
        reactions: [{ emoji: '👍', by: ['Omar Haddad', 'Priya Shah', me] }],
    },
    { id: 'm2', from: 'Omar Haddad', at: new Date('2025-01-15T11:42:00Z'), text: 'Nice work. I will share it with the sales team.', reactions: [] },
];
var firstName = function (name) { return name.split(' ')[0]; };
// 'Omar, Priya and you': other people by first name, the person last.
function whoReacted(by) {
    var names = __spreadArray(__spreadArray([], by.filter(function (n) { return n !== me; }).map(firstName), true), (by.includes(me) ? ['you'] : []), true);
    if (names.length === 1)
        return names[0] === 'you' ? 'You' : names[0];
    return "".concat(names.slice(0, -1).join(', '), " and ").concat(names[names.length - 1]);
}
// 'Thumbs up, 3 reactions'. The chip's aria-pressed says whether the person reacted.
function chipName(r) {
    var count = "".concat(r.by.length, " ").concat(r.by.length === 1 ? 'reaction' : 'reactions');
    return "".concat(emojiName(r.emoji), ", ").concat(count);
}
export default function MessageReactionsQuickPick() {
    var _a = useState(firstThread), thread = _a[0], setThread = _a[1];
    // Each row's 'Add reaction' button by row id. When the chip that had focus goes away, focus goes there.
    var addButtons = useRef({});
    var focusAdd = useRef(null);
    useEffect(function () {
        var _a;
        if (!focusAdd.current)
            return;
        (_a = addButtons.current[focusAdd.current]) === null || _a === void 0 ? void 0 : _a.focus();
        focusAdd.current = null;
    });
    // The row whose quick pick is open, and the button it opens from. Both stay set while it fades out.
    var _b = useState(null), pickRow = _b[0], setPickRow = _b[1];
    var _c = useState(null), pickAnchor = _c[0], setPickAnchor = _c[1];
    var _d = useState(false), pickOpen = _d[0], setPickOpen = _d[1];
    // The count changes at once. A real app sends the change to the server and puts it back if that fails.
    function toggle(rowId, emoji) {
        var row = thread.find(function (m) { return m.id === rowId; });
        var chip = row === null || row === void 0 ? void 0 : row.reactions.find(function (r) { return r.emoji === emoji; });
        // The person's reaction was the last one, so the chip goes away.
        if (chip && chip.by.length === 1 && chip.by[0] === me)
            focusAdd.current = rowId;
        setThread(function (rows) {
            return rows.map(function (m) {
                if (m.id !== rowId)
                    return m;
                var has = m.reactions.find(function (r) { return r.emoji === emoji; });
                var reactions = has
                    ? m.reactions.map(function (r) {
                        return r.emoji !== emoji ? r : __assign(__assign({}, r), { by: r.by.includes(me) ? r.by.filter(function (n) { return n !== me; }) : __spreadArray(__spreadArray([], r.by, true), [me], false) });
                    })
                    : __spreadArray(__spreadArray([], m.reactions, true), [{ emoji: emoji, by: [me] }], false);
                // A chip with no reactions left goes away.
                return __assign(__assign({}, m), { reactions: reactions.filter(function (r) { return r.by.length > 0; }) });
            });
        });
    }
    function openPick(m, anchor) {
        if (pickOpen && (pickRow === null || pickRow === void 0 ? void 0 : pickRow.id) === m.id) {
            setPickOpen(false);
            return;
        }
        setPickRow(m);
        setPickAnchor(anchor);
        setPickOpen(true);
    }
    // Escape, a click outside and a pick close it. Popover's returnFocus gives focus back to 'Add reaction'.
    function closePick() {
        setPickOpen(false);
    }
    function pick(emoji) {
        if (!pickRow)
            return;
        closePick();
        toggle(pickRow.id, emoji);
    }
    // The open row, read from the thread so the quick pick shows its reactions as they are now.
    var openRow = thread.find(function (m) { return m.id === (pickRow === null || pickRow === void 0 ? void 0 : pickRow.id); });
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map(function (m) { return (<Message key={m.id} aria-label={m.from} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>} footer={<Cluster gap="small">
                  {m.reactions.map(function (r) { return (<Tooltip key={r.emoji} title={whoReacted(r.by)}>
                      <Tag variant="contained" size="small" state={r.by.includes(me) ? 'selected' : 'enabled'} label={"".concat(r.emoji, " ").concat(r.by.length)} aria-label={chipName(r)} onClick={function () { return toggle(m.id, r.emoji); }}/>
                    </Tooltip>); })}
                  <Tooltip title="Add reaction">
                    <IconButton color="iconOnly" state={pickOpen && (pickRow === null || pickRow === void 0 ? void 0 : pickRow.id) === m.id ? 'selected' : 'enabled'} size="small" ref={function (el) { addButtons.current[m.id] = el; }} iconName="SmilePlus" ariaLabel={"Add reaction to message from ".concat(m.from)} aria-haspopup="menu" aria-expanded={pickOpen && (pickRow === null || pickRow === void 0 ? void 0 : pickRow.id) === m.id} onClick={function (e) { return openPick(m, e.currentTarget); }}/>
                  </Tooltip>
                </Cluster>}>
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>); })}
        </Stack>
      </Stack>
      {/* A navigable Menu focuses its first item and takes the arrow keys, Home, End and letters. */}
      <Popover open={pickOpen} anchorEl={pickAnchor} onClose={closePick} returnFocus>
        <Menu navigable aria-label="Add reaction" width={200}>
          {quickEmoji.map(function (q) { return (<MenuItem key={q.emoji} size="small" icon={q.emoji} label={q.name} 
        // Picking an emoji the person already used removes it.
        tag={(openRow === null || openRow === void 0 ? void 0 : openRow.reactions.some(function (r) { return r.emoji === q.emoji && r.by.includes(me); })) ? { label: 'Added', variant: 'textOnly' } : undefined} onClick={function () { return pick(q.emoji); }}/>); })}
        </Menu>
      </Popover>
    </Center>);
}
