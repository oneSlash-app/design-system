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
import EmojiPicker from '../../components/emojiPicker';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
var firstThread = [
    {
        id: 'm1',
        from: 'Ben Carter',
        at: new Date('2025-01-15T11:40:00Z'),
        text: 'The pricing page is live.',
        reactions: [
            { emoji: '👍', name: 'Thumbs up', by: ['Omar Reyes', me] },
            { emoji: '🙌', name: 'Raised hands', by: ['Omar Reyes'] },
        ],
    },
    { id: 'm2', from: 'Omar Reyes', at: new Date('2025-01-15T11:42:00Z'), text: 'Nice work. I will share it with the sales team.', reactions: [] },
];
var firstName = function (name) { return name.split(' ')[0]; };
// 'Omar and you': other people by first name, the person last.
function whoReacted(by) {
    var names = __spreadArray(__spreadArray([], by.filter(function (n) { return n !== me; }).map(firstName), true), (by.includes(me) ? ['you'] : []), true);
    if (names.length === 1)
        return names[0] === 'you' ? 'You' : names[0];
    return "".concat(names.slice(0, -1).join(', '), " and ").concat(names[names.length - 1]);
}
// 'Thumbs up, 3 reactions'. The chip's aria-pressed says whether the person reacted.
function chipName(r) {
    var count = "".concat(r.by.length, " ").concat(r.by.length === 1 ? 'reaction' : 'reactions');
    return "".concat(r.name, ", ").concat(count);
}
export default function MessageReactionsPicker() {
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
    // The row whose picker is open, and the button it opens from. Both stay set while it fades out.
    var _b = useState(null), pickRow = _b[0], setPickRow = _b[1];
    var _c = useState(null), pickAnchor = _c[0], setPickAnchor = _c[1];
    var _d = useState(false), pickOpen = _d[0], setPickOpen = _d[1];
    // The count changes at once. A real app sends the change to the server and puts it back if that fails.
    function toggle(rowId, emoji, name) {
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
                    : __spreadArray(__spreadArray([], m.reactions, true), [{ emoji: emoji, name: name, by: [me] }], false);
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
    // The open row, read from the thread so the picker shows its reactions as they are now.
    var openRow = thread.find(function (m) { return m.id === (pickRow === null || pickRow === void 0 ? void 0 : pickRow.id); });
    var mine = openRow ? openRow.reactions.filter(function (r) { return r.by.includes(me); }).map(function (r) { return r.emoji; }) : [];
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map(function (m) { return (<Message key={m.id} aria-label={m.from} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>} footer={<Cluster gap="small">
                  {m.reactions.map(function (r) { return (<Tooltip key={r.emoji} title={whoReacted(r.by)}>
                      <Tag variant="contained" size="small" state={r.by.includes(me) ? 'selected' : 'enabled'} label={"".concat(r.emoji, " ").concat(r.by.length)} aria-label={chipName(r)} onClick={function () { return toggle(m.id, r.emoji, r.name); }}/>
                    </Tooltip>); })}
                  <Tooltip title="Add reaction">
                    <IconButton color="iconOnly" state={pickOpen && (pickRow === null || pickRow === void 0 ? void 0 : pickRow.id) === m.id ? 'selected' : 'enabled'} size="small" ref={function (el) { addButtons.current[m.id] = el; }} iconName="SmilePlus" ariaLabel={"Add reaction to message from ".concat(m.from)} aria-haspopup="dialog" aria-expanded={pickOpen && (pickRow === null || pickRow === void 0 ? void 0 : pickRow.id) === m.id} onClick={function (e) { return openPick(m, e.currentTarget); }}/>
                  </Tooltip>
                </Cluster>}>
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>); })}
        </Stack>
      </Stack>
      {/* The picker focuses its search. ArrowDown enters the grid; Tab and Shift+Tab move between the search and the grid. */}
      <Popover open={pickOpen} anchorEl={pickAnchor} onClose={closePick} returnFocus aria-label="Pick a reaction">
        <EmojiPicker id="message-reactions-picker" aria-label="Add reaction" 
    // The emoji the person already used show pressed. Picking one again removes it.
    selected={mine} onPick={function (emoji) {
            if (!pickRow)
                return;
            closePick();
            toggle(pickRow.id, emoji.char, emoji.name);
        }}/>
      </Popover>
    </Center>);
}
