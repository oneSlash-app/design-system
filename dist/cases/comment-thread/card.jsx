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
import { useState } from 'react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Alert from '../../components/alert';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import { Center, Cluster, Stack } from '../../components/layout';
var firstComments = [
    {
        id: 'c1',
        from: 'Ben Carter',
        when: 'Nov 16, 2026, 2:40 PM',
        text: 'The headline wraps to three lines on a phone, and the sign-up button drops below the fold. Can we cut the headline to one line there, or make the type a size smaller? I would rather keep the button in view than keep every word.',
        place: 'Homepage design, frame Hero',
        replies: 2,
        unread: true,
    },
    {
        id: 'c2',
        from: 'Omar Reyes',
        when: 'Nov 16, 2026, 11:15 AM',
        text: 'The Team plan should read $25 per seat, not $25.',
        place: 'Homepage design, frame Pricing',
        replies: 1,
        done: true,
    },
    {
        id: 'c3',
        from: 'Mia Park',
        when: 'Nov 15, 2026, 4:30 PM',
        text: 'The footer links need more room between them on a phone.',
        place: 'Homepage design, frame Footer',
        replies: 0,
    },
];
// The card shows about three lines. The caller cuts the text at a word, and the thread shows it in full.
function excerpt(text, max) {
    if (max === void 0) { max = 160; }
    if (text.length <= max)
        return text;
    return "".concat(text.slice(0, text.lastIndexOf(' ', max)), "\u2026");
}
function repliesLine(n) {
    if (n === 0)
        return 'No replies yet';
    return "".concat(n, " ").concat(n === 1 ? 'reply' : 'replies');
}
export default function CommentThreadCard() {
    var _a = useState(firstComments), comments = _a[0], setComments = _a[1];
    // The comment whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
    var _b = useState(null), menuId = _b[0], setMenuId = _b[1];
    var _c = useState(null), menuAnchor = _c[0], setMenuAnchor = _c[1];
    var _d = useState(false), menuOpen = _d[0], setMenuOpen = _d[1];
    // What the polite line says after Mark Done or Reopen. The count gives each change a fresh line, so it is read again.
    var _e = useState(null), said = _e[0], setSaid = _e[1];
    var menuComment = comments.find(function (c) { return c.id === menuId; });
    function openMenu(c, anchor) {
        if (menuOpen && menuId === c.id) {
            setMenuOpen(false);
            return;
        }
        setMenuId(c.id);
        setMenuAnchor(anchor);
        setMenuOpen(true);
    }
    // Every item closes the menu, and the Popover gives focus back to More. The change shows on the card.
    function choose(change) {
        var id = menuId;
        setMenuOpen(false);
        // A real app sends the change to the server here.
        setComments(function (list) { return list.map(function (c) { return (c.id === id ? __assign(__assign({}, c), change(c)) : c); }); });
    }
    // Focus goes back to More, whose name does not change, so the polite line says what happened.
    function toggleDone() {
        var wasDone = !!(menuComment === null || menuComment === void 0 ? void 0 : menuComment.done);
        choose(function (c) { return ({ done: !c.done }); });
        setSaid(function (s) { var _a; return ({ text: wasDone ? 'Reopened.' : 'Marked done.', n: ((_a = s === null || s === void 0 ? void 0 : s.n) !== null && _a !== void 0 ? _a : 0) + 1 }); });
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Comments</Heading>
        {said && (
        // An inline Alert is a polite status. It leaves after 5 seconds; the card's Tag still shows the state.
        <Alert key={said.n} variant="inline" type="success" message={said.text} onClose={function () { return setSaid(null); }}/>)}
        {/* A real app gives the list that holds the cards role="feed". */}
        <Stack gap="medium">
          {comments.map(function (c) { return (<Message key={c.id} aria-label={c.unread ? "Unread comment from ".concat(c.from) : "Comment from ".concat(c.from)} avatar={<UserImage userHandle={c.from} decorative/>} name={c.from} meta={<>
                  {/* Cards span days, so each says its date and time in full, written by the app. */}
                  <Paragraph size="caption" tone="secondary" measure="none">{c.when}</Paragraph>
                  {c.unread && <Tag variant="dot" size="small" color="info" label="Unread"/>}
                  {c.done && <Tag variant="textOnly" size="small" label="Done"/>}
                  {c.saved && <Tag variant="textOnly" size="small" label="Saved"/>}
                </>} footer={<Stack gap="small">
                  <Paragraph size="body2" tone="secondary" measure="none">{c.place}</Paragraph>
                  {c.reacted && (<Cluster>
                      <Tag variant="contained" size="small" state="selected" label="👍 1" aria-label="Thumbs up, 1 reaction"/>
                    </Cluster>)}
                  {/* The link opens the thread. The card itself is not a button. */}
                  <Cluster gap="small">
                    <Link href={"/comments/".concat(c.id)} size="body2">Open thread from {c.from}</Link>
                    <Paragraph size="body2" tone="secondary" measure="none">{repliesLine(c.replies)}</Paragraph>
                  </Cluster>
                </Stack>} 
        // One More button, in the tab order. It stays on screen while its menu is open.
        actionsVisible={menuOpen && menuId === c.id} actions={<Tooltip title="More">
                  <IconButton color="iconOnly" state={menuOpen && menuId === c.id ? 'selected' : 'enabled'} size="small" iconName="Ellipsis" ariaLabel={"More actions for comment from ".concat(c.from)} aria-haspopup="menu" aria-expanded={menuOpen && menuId === c.id} onClick={function (e) { return openMenu(c, e.currentTarget); }}/>
                </Tooltip>}>
              <Paragraph measure="none">{excerpt(c.text)}</Paragraph>
            </Message>); })}
        </Stack>
      </Stack>
      {/* A navigable Menu focuses its first item and takes the arrow keys, Home, End and letters. */}
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        <Menu navigable aria-label="Comment actions" width={200}>
          <MenuItem size="small" iconName="SmilePlus" label={(menuComment === null || menuComment === void 0 ? void 0 : menuComment.reacted) ? 'Remove Reaction' : 'Add Reaction'} onClick={function () { return choose(function (c) { return ({ reacted: !c.reacted }); }); }}/>
          <MenuItem size="small" iconName="Bookmark" label={(menuComment === null || menuComment === void 0 ? void 0 : menuComment.saved) ? 'Remove from Saved' : 'Save'} onClick={function () { return choose(function (c) { return ({ saved: !c.saved }); }); }}/>
          <MenuItem size="small" iconName="Check" label={(menuComment === null || menuComment === void 0 ? void 0 : menuComment.done) ? 'Reopen' : 'Mark Done'} onClick={toggleDone}/>
          {(menuComment === null || menuComment === void 0 ? void 0 : menuComment.unread) && <MenuItem size="small" iconName="MailOpen" label="Mark as Read" onClick={function () { return choose(function () { return ({ unread: false }); }); }}/>}
        </Menu>
      </Popover>
    </Center>);
}
