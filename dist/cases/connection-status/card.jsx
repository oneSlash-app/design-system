'use client';
import { useEffect, useRef, useState } from 'react';
import { Figma, FileText } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import Line from '../../components/line';
import Icon from '../../components/icon';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server: only the sources that need a person. The other 3 work.
var total = 5;
var firstSources = [
    { id: 'figma', name: 'Figma', status: 'Needs reconnect', syncedMinutesAgo: 2 * 24 * 60, line: 'Access ran out. Design comments since Nov 14, 2026 are missing.' },
    { id: 'notion', name: 'Notion', status: 'Not responding', syncedMinutesAgo: 35, line: 'Notion has not answered since 2:10 PM. Docs may be out of date.' },
];
export default function ConnectionStatusCard() {
    var _a = useState(firstSources), sources = _a[0], setSources = _a[1];
    var _b = useState(null), working = _b[0], setWorking = _b[1];
    // The minutes above count back from when the page opened.
    var openedAt = useState(function () { return Date.now(); })[0];
    var timers = useRef([]);
    var toastIds = useRef([]);
    var title = useRef(null);
    // Each source's Button by id, so focus can move to the next one when a fixed source leaves the card.
    var buttons = useRef({});
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // On unmount it stops every request and closes every toast it opened.
    useEffect(function () { return function () {
        timers.current.forEach(clearTimeout);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // 'Reconnect' stands in for the provider's sign-in; 'Try Again' asks the source at once. Both work here.
    function fix(s) {
        if (working)
            return;
        setWorking(s.id);
        timers.current.push(setTimeout(function () {
            var _a;
            setWorking(null);
            var at = sources.findIndex(function (x) { return x.id === s.id; });
            var rest = sources.filter(function (x) { return x.id !== s.id; });
            setSources(rest);
            toastIds.current.push(toast({ type: 'success', message: "".concat(s.name, " is connected and syncing again.") }));
            // The fixed source leaves the card: focus goes to the next source, the one before on the last row, or the title.
            var neighbor = (_a = rest[at]) !== null && _a !== void 0 ? _a : rest[at - 1];
            focusNext.current = function () { var _a; return (_a = (neighbor ? buttons.current[neighbor.id] : title.current)) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200));
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="medium">
        <Line />
        <Heading ref={title} tabIndex={-1} level={2} size="h6">
          {sources.length === 0 ? 'Sources' : "".concat(sources.length, " ").concat(sources.length === 1 ? 'source needs' : 'sources need', " you")}
        </Heading>
        {sources.length === 0 ? (<Paragraph tone="secondary" size="body2" measure="none">{"All ".concat(total, " sources are working.")}</Paragraph>) : (<Stack gap="large">
            {sources.map(function (s) {
                var busy = working === s.id;
                var reconnect = s.status === 'Needs reconnect';
                return (<Cluster key={s.id} justify="between" align="start">
                  <Stack gap="small">
                    <Cluster gap="small">
                      <Icon icon={s.id === 'figma' ? Figma : FileText} size="small" color="secondary"/>
                      <Heading level={3} size="subtitle2">{s.name}</Heading>
                    </Cluster>
                    <Cluster gap="small">
                      <Tag variant="dot" size="small" color={reconnect ? 'warning' : 'error'} label={s.status}/>
                      <Cluster gap="small">
                        <Paragraph size="caption" tone="secondary" measure="none">Synced</Paragraph>
                        <TimeStamp createdAt={openedAt - s.syncedMinutesAgo * 60 * 1000} dateFormat="relative" data={s.syncedMinutesAgo < 24 * 60 ? 'time' : 'date'}/>
                      </Cluster>
                    </Cluster>
                    <Paragraph tone="secondary" size="body2" measure="none">{s.line}</Paragraph>
                  </Stack>
                  <Button ref={function (el) { buttons.current[s.id] = el; }} size="small" type={reconnect ? 'primary' : 'secondary'} state={working && !busy ? 'disabled' : 'enabled'} label={reconnect ? 'Reconnect' : 'Try Again'} aria-label={reconnect ? "Reconnect ".concat(s.name) : "Try again to reach ".concat(s.name)} loading={busy} onClickButton={function () { return fix(s); }}/>
                </Cluster>);
            })}
          </Stack>)}
        {/* A real app links to its integrations page. Link has no click handler to keep the example here, so it uses '#'. */}
        <Cluster>
          <Link href="#" size="body2">See All Sources</Link>
        </Cluster>
      </Stack>
    </Center>);
}
