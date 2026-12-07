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
import { useEffect, useRef, useState } from 'react';
import { Activity, FileText, Receipt, Users } from 'lucide-react';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Alert from '../../components/alert';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import Icon from '../../components/icon';
import Tag from '../../components/tag';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';
// The servers the product knows. A real app keeps this list on its server, and reads each server's tools from the server itself.
var known = [
    {
        id: 'northwind',
        name: 'Northwind CRM',
        short: 'Northwind',
        host: 'tools.northwind.example',
        does: 'Search contacts and deals, and add notes to them.',
        icon: Users,
        tools: [
            { name: 'Search contacts', does: 'Finds contacts by name, company or email.' },
            { name: 'Read a deal', does: 'Reads the stage, the value and the notes of a deal.' },
            { name: 'Add a note', does: 'Risky: it adds a note that the whole sales team sees.' },
            { name: 'Update a deal', does: 'Risky: it changes the stage or the value of a deal.' },
            { name: 'Delete a contact', does: 'Risky: it deletes a contact for good.' },
        ],
    },
    {
        id: 'harbor',
        name: 'Harbor Docs',
        short: 'Harbor',
        host: 'tools.harbor.example',
        does: "Search and read your team's documents.",
        icon: FileText,
        tools: [
            { name: 'Search documents', does: 'Finds documents by their words.' },
            { name: 'Read a document', does: 'Reads the text of one document.' },
        ],
    },
    {
        id: 'tally',
        name: 'Tally Billing',
        short: 'Tally',
        host: 'tools.tally.example',
        does: 'Look up invoices and customers.',
        icon: Receipt,
        tools: [
            { name: 'Find an invoice', does: 'Finds invoices by customer, date or amount.' },
            { name: 'Refund an invoice', does: 'Risky: it sends money back to a customer.' },
        ],
    },
    {
        id: 'beacon',
        name: 'Beacon Status',
        short: 'Beacon',
        host: 'tools.beacon.example',
        does: 'Read incidents and uptime.',
        icon: Activity,
        tools: [],
    },
];
// The example shows an admin's view. A real app passes `canAdd` from the person's role.
export default function ToolServerConnectFromList(_a) {
    var _b = _a === void 0 ? {} : _a, _c = _b.canAdd, canAdd = _c === void 0 ? true : _c;
    var _d = useState({ harbor: true }), connected = _d[0], setConnected = _d[1];
    // Opens on the Modal, as if the person chose Connect on Northwind CRM and logged in there.
    var _e = useState(canAdd ? known[0] : null), reviewing = _e[0], setReviewing = _e[1];
    // The row whose check and login are running, and the row that did not answer.
    var _f = useState(null), checking = _f[0], setChecking = _f[1];
    var _g = useState(null), failed = _g[0], setFailed = _g[1];
    var _h = useState(false), connecting = _h[0], setConnecting = _h[1];
    var timer = useRef();
    // Each row's Button by server id: 'Connect' at first, 'Manage Tools' once it is connected.
    var rowButtons = useRef({});
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var busy = checking !== null || connecting;
    // Stands in for the check of the server and its own login page. The Button keeps focus while it runs.
    function handleChoose(s) {
        if (busy)
            return;
        setFailed(null);
        setChecking(s.id);
        timer.current = setTimeout(function () {
            setChecking(null);
            // Beacon Status stands in for a server that does not answer. The row says so and the Button stays.
            if (s.tools.length === 0) {
                setFailed(s.id);
                return;
            }
            setReviewing(s);
        }, 1200);
    }
    // Escape, a click outside and Cancel all close it, except while the request runs. Nothing is connected.
    function handleClose() {
        if (connecting || !reviewing)
            return;
        var id = reviewing.id;
        setReviewing(null);
        focusNext.current = function () { var _a; return (_a = rowButtons.current[id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function handleConnect() {
        if (connecting || !reviewing)
            return;
        var id = reviewing.id;
        setConnecting(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setConnecting(false);
            setConnected(function (current) {
                var _a;
                return (__assign(__assign({}, current), (_a = {}, _a[id] = true, _a)));
            });
            setReviewing(null);
            // The row now says 'Connected', so no toast. Its 'Connect' is gone, so focus goes to its 'Manage Tools'.
            focusNext.current = function () { var _a; return (_a = rowButtons.current[id]) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Tool servers</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">A tool server gives Acme Agent more tools, such as a search of your CRM. It speaks the Model Context Protocol (MCP).</Paragraph>
        </Stack>
        {/* One line says why there is no Connect, and who can connect a server. */}
        {!canAdd && <Alert type="info" variant="inline" message="Only admins can connect a tool server. Your admin is Dana Lee." autoDismiss={false}/>}
        {/* On a phone each row stacks: the icon stays at the start, and the Button comes last. */}
        <TableContainer stackOnPhone>
          {known.map(function (s) {
            var isConnected = Boolean(connected[s.id]);
            return (<TableRow key={s.id}>
                <TableCell width="36px" lead><Icon icon={s.icon} size="small" color="secondary"/></TableCell>
                <TableCell>
                  <Stack gap="small">
                    <Cluster gap="small">
                      <Heading level={2} size="subtitle1">{s.name}</Heading>
                      {isConnected && <Tag variant="dot" size="small" label="Connected"/>}
                    </Cluster>
                    <Paragraph tone="secondary" size="body2" measure="none">{s.does}</Paragraph>
                    {failed === s.id && (<Alert type="error" variant="inline" message={"".concat(s.name, " did not answer, so nothing was connected. Try again in a minute.")} autoDismiss={false}/>)}
                  </Stack>
                </TableCell>
                {/* A fixed last column keeps every row's Button in one place. */}
                <TableCell width="140px" align="right">
                  <Cluster justify="end">
                    {isConnected ? (
                // 'Manage Tools' opens the case 'Tools of a connected server'.
                <Button ref={function (el) { rowButtons.current[s.id] = el; }} size="small" type="tertiary" state="enabled" label="Manage Tools" aria-label={"Manage tools of ".concat(s.name)} href={"/settings/tool-servers/".concat(s.id)}/>) : (canAdd && (<Button ref={function (el) { rowButtons.current[s.id] = el; }} size="small" type="secondary" state={busy && checking !== s.id ? 'disabled' : 'enabled'} label="Connect" aria-label={"Connect ".concat(s.name)} loading={checking === s.id} onClickButton={function () { return handleChoose(s); }}/>))}
                  </Cluster>
                </TableCell>
              </TableRow>);
        })}
        </TableContainer>
        {/* A server the list does not have is added by its address, in the same Modal as the option 'Add by address'. */}
        {canAdd && (<Cluster gap="small">
            <Paragraph tone="secondary" size="body2" measure="none">Not in the list?</Paragraph>
            <Button size="small" type="textOnly" state={busy ? 'disabled' : 'enabled'} label="Connect by Address" onClickButton={function () { return console.info('Open Connect Tool Server'); }}/>
          </Cluster>)}
      </Stack>

      <Modal isOpen={reviewing !== null} size="small" title={reviewing ? "Connect ".concat(reviewing.name) : 'Connect'} onClose={handleClose} actions={<>
            <Button size="small" type="tertiary" state={connecting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose}/>
            <Button size="small" type="primary" state="enabled" label="Connect" loading={connecting} onClickButton={handleConnect}/>
          </>}>
        {reviewing && (<Stack gap="large">
            <Stack gap="small">
              <Heading level={3} size="subtitle1">{reviewing.name} offers {reviewing.tools.length} tools</Heading>
              <Paragraph mono size="caption" tone="secondary" measure="none">{reviewing.host}</Paragraph>
            </Stack>
            {/* One block per tool, in the server's own words. */}
            <Stack gap="large">
              {reviewing.tools.map(function (t) { return (<Stack key={t.name} gap="small">
                  <Paragraph size="body2" measure="none">{t.name}</Paragraph>
                  <Paragraph size="body2" tone="secondary" measure="none">{t.does}</Paragraph>
                </Stack>); })}
            </Stack>
            <Paragraph size="body2" tone="secondary" measure="none">
              The server wrote these lines. Acme Agent will use these tools for everyone in Acme, with your {reviewing.short} login. A tool that only reads starts on Allow. A risky tool starts on Ask.
            </Paragraph>
          </Stack>)}
      </Modal>
    </Center>);
}
