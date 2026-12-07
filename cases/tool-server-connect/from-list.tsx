'use client';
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

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;
type Tool = { name: string; does: string };
type Known = {
  id: string;
  name: string;
  /** The short name its login goes by. */
  short: string;
  host: string;
  /** One line on what its tools do. */
  does: string;
  icon: typeof Users;
  tools: Tool[];
};

// The servers the product knows. A real app keeps this list on its server, and reads each server's tools from the server itself.
const known: Known[] = [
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
export default function ToolServerConnectFromList({ canAdd = true }: { canAdd?: boolean } = {}) {
  const [connected, setConnected] = useState<Record<string, boolean>>({ harbor: true });
  // Opens on the Modal, as if the person chose Connect on Northwind CRM and logged in there.
  const [reviewing, setReviewing] = useState<Known | null>(canAdd ? known[0] : null);
  // The row whose check and login are running, and the row that did not answer.
  const [checking, setChecking] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  // Each row's Button by server id: 'Connect' at first, 'Manage Tools' once it is connected.
  const rowButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const busy = checking !== null || connecting;

  // Stands in for the check of the server and its own login page. The Button keeps focus while it runs.
  function handleChoose(s: Known) {
    if (busy) return;
    setFailed(null);
    setChecking(s.id);
    timer.current = setTimeout(() => {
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
    if (connecting || !reviewing) return;
    const id = reviewing.id;
    setReviewing(null);
    focusNext.current = () => rowButtons.current[id]?.focus();
  }

  function handleConnect() {
    if (connecting || !reviewing) return;
    const id = reviewing.id;
    setConnecting(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setConnecting(false);
      setConnected((current) => ({ ...current, [id]: true }));
      setReviewing(null);
      // The row now says 'Connected', so no toast. Its 'Connect' is gone, so focus goes to its 'Manage Tools'.
      focusNext.current = () => rowButtons.current[id]?.focus();
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Tool servers</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">A tool server gives Acme Agent more tools, such as a search of your CRM. It speaks the Model Context Protocol (MCP).</Paragraph>
        </Stack>
        {/* One line says why there is no Connect, and who can connect a server. */}
        {!canAdd && <Alert type="info" variant="inline" message="Only admins can connect a tool server. Your admin is Dana Lee." autoDismiss={false} />}
        {/* On a phone each row stacks: the icon stays at the start, and the Button comes last. */}
        <TableContainer stackOnPhone>
          {known.map((s) => {
            const isConnected = Boolean(connected[s.id]);
            return (
              <TableRow key={s.id}>
                <TableCell width="36px" lead><Icon icon={s.icon} size="small" color="secondary" /></TableCell>
                <TableCell>
                  <Stack gap="small">
                    <Cluster gap="small">
                      <Heading level={2} size="subtitle1">{s.name}</Heading>
                      {isConnected && <Tag variant="dot" size="small" label="Connected" />}
                    </Cluster>
                    <Paragraph tone="secondary" size="body2" measure="none">{s.does}</Paragraph>
                    {failed === s.id && (
                      <Alert type="error" variant="inline" message={`${s.name} did not answer, so nothing was connected. Try again in a minute.`} autoDismiss={false} />
                    )}
                  </Stack>
                </TableCell>
                {/* A fixed last column keeps every row's Button in one place. */}
                <TableCell width="140px" align="right">
                  <Cluster justify="end">
                    {isConnected ? (
                      // 'Manage Tools' opens the case 'Tools of a connected server'.
                      <Button ref={(el: Focusable) => { rowButtons.current[s.id] = el; }} size="small" type="tertiary" state="enabled" label="Manage Tools" aria-label={`Manage tools of ${s.name}`} href={`/settings/tool-servers/${s.id}`} />
                    ) : (
                      canAdd && (
                        <Button ref={(el: Focusable) => { rowButtons.current[s.id] = el; }} size="small" type="secondary" state={busy && checking !== s.id ? 'disabled' : 'enabled'} label="Connect" aria-label={`Connect ${s.name}`} loading={checking === s.id} onClickButton={() => handleChoose(s)} />
                      )
                    )}
                  </Cluster>
                </TableCell>
              </TableRow>
            );
          })}
        </TableContainer>
        {/* A server the list does not have is added by its address, in the same Modal as the option 'Add by address'. */}
        {canAdd && (
          <Cluster gap="small">
            <Paragraph tone="secondary" size="body2" measure="none">Not in the list?</Paragraph>
            <Button size="small" type="textOnly" state={busy ? 'disabled' : 'enabled'} label="Connect by Address" onClickButton={() => console.info('Open Connect Tool Server')} />
          </Cluster>
        )}
      </Stack>

      <Modal
        isOpen={reviewing !== null}
        size="small"
        title={reviewing ? `Connect ${reviewing.name}` : 'Connect'}
        onClose={handleClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={connecting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose} />
            <Button size="small" type="primary" state="enabled" label="Connect" loading={connecting} onClickButton={handleConnect} />
          </>
        }
      >
        {reviewing && (
          <Stack gap="large">
            <Stack gap="small">
              <Heading level={3} size="subtitle1">{reviewing.name} offers {reviewing.tools.length} tools</Heading>
              <Paragraph mono size="caption" tone="secondary" measure="none">{reviewing.host}</Paragraph>
            </Stack>
            {/* One block per tool, in the server's own words. */}
            <Stack gap="large">
              {reviewing.tools.map((t) => (
                <Stack key={t.name} gap="small">
                  <Paragraph size="body2" measure="none">{t.name}</Paragraph>
                  <Paragraph size="body2" tone="secondary" measure="none">{t.does}</Paragraph>
                </Stack>
              ))}
            </Stack>
            <Paragraph size="body2" tone="secondary" measure="none">
              The server wrote these lines. Acme Agent will use these tools for everyone in Acme, with your {reviewing.short} login. A tool that only reads starts on Allow. A risky tool starts on Ask.
            </Paragraph>
          </Stack>
        )}
      </Modal>
    </Center>
  );
}
