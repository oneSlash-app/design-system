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
import Alert from '../../components/alert';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import VisuallyHidden from '../../components/visuallyHidden';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server. These are the rows of the last refresh that worked, at 2:40 PM.
var firstComments = [
    { id: 'c1', from: 'Ben Carter', at: '2026-11-16T14:12:00Z', text: 'Finance is at 88 percent of its plan. Who has the numbers for the other teams?' },
    { id: 'c2', from: 'Omar Reyes', at: '2026-11-16T14:26:00Z', text: 'Design spent 96 percent of its plan. One invoice is still open.' },
    { id: 'c3', from: 'Mia Park', at: '2026-11-16T14:38:00Z', text: 'Support is at 91 percent. I will post the table today.' },
];
// What a refresh that works brings in.
var newerComments = [
    { id: 'c4', from: 'Ben Carter', at: '2026-11-16T14:44:00Z', text: 'Marketing went over its plan by 4 percent.' },
    { id: 'c5', from: 'Mia Park', at: '2026-11-16T14:49:00Z', text: 'The table for Support is in the report now.' },
];
// '2:40 PM', on the same clock as the rows. `Alert` takes its message as a string, so the time is written here
// and not with `TimeStamp`. Some browsers put a narrow space before 'PM'.
var clock = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' });
var timeOf = function (at) { return clock.format(new Date(at)).replace(/ /g, ' '); };
export default function RefreshFailureLine() {
    var _a = useState(firstComments), comments = _a[0], setComments = _a[1];
    // When the rows on screen were read. A failed refresh does not change it.
    var _b = useState('2026-11-16T14:40:00Z'), shownFrom = _b[0], setShownFrom = _b[1];
    // Opens on the line, as if a refresh just failed.
    var _c = useState(true), failed = _c[0], setFailed = _c[1];
    // Which control asked for the refresh that is running. Only that one shows loading.
    var _d = useState(null), working = _d[0], setWorking = _d[1];
    // What a screen reader hears when a refresh ends.
    var _e = useState(''), said = _e[0], setSaid = _e[1];
    var requests = useRef(0);
    var request = useRef();
    var refreshButton = useRef(null);
    // A focus move that waits for the next render.
    var focusNext = useRef();
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(request.current); }; }, []);
    // 'Refresh' and 'Try Again' ask for the same thing. One refresh runs at a time.
    function refresh(from) {
        if (working)
            return;
        requests.current += 1;
        // Stands in for the server: every second request works, so both ends can be reached.
        var works = requests.current % 2 === 0;
        var again = failed;
        setWorking(from);
        setSaid('');
        // Stands in for the request to the server.
        request.current = setTimeout(function () {
            setWorking(null);
            if (!works) {
                // The rows and their time stay as they are. The line shows, or stays.
                setFailed(true);
                // The line says it the first time by itself. A second failure changes nothing on screen, so it is said here.
                if (again)
                    setSaid('Could not refresh again.');
                return;
            }
            var fresh = newerComments.filter(function (n) { return !comments.some(function (c) { return c.id === n.id; }); });
            setComments(function (rows) { return __spreadArray(__spreadArray([], rows, true), fresh, true); });
            setShownFrom(requests.current === 2 ? '2026-11-16T14:52:00Z' : '2026-11-16T14:58:00Z');
            setFailed(false);
            // No toast: the new rows are on screen. A screen reader hears it in a hidden status.
            setSaid(fresh.length > 0 ? "Comments refreshed. ".concat(fresh.length, " new comments.") : 'Comments refreshed. No new comments.');
            // The line and 'Try Again' are gone, so focus goes to 'Refresh'. After 'Refresh', focus is there already.
            if (from === 'try-again')
                focusNext.current = function () { var _a; return (_a = refreshButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Comments</Heading>
          {/* One name the whole time. While it works it shows a spinner, and while 'Try Again' works it waits. */}
          <Tooltip title="Refresh">
            <IconButton ref={refreshButton} color="iconOnly" state={working === 'try-again' ? 'disabled' : 'enabled'} size="small" iconName="RefreshCw" ariaLabel="Refresh comments" loading={working === 'refresh'} onClick={function () { return refresh('refresh'); }}/>
          </Tooltip>
        </Cluster>
        {/* The line stays until a refresh works: no close button and no timer. It says how old the rows are. */}
        {failed && (<Alert id="refresh-failure-line" type="warning" variant="inline" autoDismiss={false} message={"Could not refresh. Showing comments from ".concat(timeOf(shownFrom), ".")} action={<Button size="small" type="secondary" state={working === 'refresh' ? 'disabled' : 'enabled'} label="Try Again" loading={working === 'try-again'} onClickButton={function () { return refresh('try-again'); }}/>}/>)}
        {/* The rows that were on screen stay. A real app gives the list that holds them role="log". */}
        <Stack gap="small">
          {comments.map(function (c) { return (<Message key={c.id} aria-label={c.from} avatar={<UserImage userHandle={c.from} decorative/>} name={c.from} meta={<TimeStamp createdAt={c.at} dateFormat="absolute" data="time" hourCycle="12" timeZone="UTC"/>}>
              <Paragraph measure="none">{c.text}</Paragraph>
            </Message>); })}
        </Stack>
        {/* A polite status, on the page before its text is set. */}
        <VisuallyHidden id="refresh-failure-status" role="status">{said}</VisuallyHidden>
      </Stack>
    </Center>);
}
