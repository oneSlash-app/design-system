'use client';
import { useEffect, useRef, useState } from 'react';
import { Plus, Server } from 'lucide-react';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Alert from '../../components/alert';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import Icon from '../../components/icon';
import Tag from '../../components/tag';
import Form from '../../components/form';
import TextField from '../../components/textField';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;
type Step = 'address' | 'login' | 'review';
type ServerRow = { id: string; name: string; host: string };
type Tool = { name: string; does: string; risky?: boolean };

const firstServers: ServerRow[] = [{ id: 'harbor', name: 'Harbor Docs', host: 'tools.harbor.example' }];

// What the server at the address said about itself. A real app reads the name and the tools from the server.
const found = {
  name: 'Plumvale CRM',
  short: 'Plumvale',
  loginHost: 'plumvale.example',
  tools: [
    { name: 'Search contacts', does: 'Finds contacts by name, company or email.' },
    { name: 'Read a deal', does: 'Reads the stage, the value and the notes of a deal.' },
    { name: 'Add a note', does: 'Risky: it adds a note that the whole sales team sees.', risky: true },
    { name: 'Update a deal', does: 'Risky: it changes the stage or the value of a deal.', risky: true },
    { name: 'Delete a contact', does: 'Risky: it deletes a contact for good.', risky: true },
  ] as Tool[],
};

function hostOf(address: string) {
  return address.replace(/^https:\/\//, '').split('/')[0];
}

// The example shows an admin's view. A real app passes `canAdd` from the person's role.
export default function ToolServerConnectByAddress({ canAdd = true }: { canAdd?: boolean } = {}) {
  const [servers, setServers] = useState(firstServers);
  // Opens on the Modal, as if the person just chose Connect Tool Server and pasted an address.
  const [open, setOpen] = useState(canAdd);
  const [step, setStep] = useState<Step>('address');
  const [address, setAddress] = useState('https://tools.plumvale.example/mcp');
  const [addressError, setAddressError] = useState('');
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const openButton = useRef<Focusable>(null);
  const addressField = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  // Each row's Manage Tools by server id, so focus can go to the server that was just connected.
  const manageButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const typed = address.trim();

  // Stands in for a request to the server.
  function later(callback: () => void) {
    setBusy(true);
    timer.current = setTimeout(() => {
      setBusy(false);
      callback();
    }, 1200);
  }

  function handleOpen() {
    setAddress('');
    setAddressError('');
    setStep('address');
    setOpen(true);
  }

  // Escape, a click outside and Cancel all close it, except while a request runs. Nothing is connected.
  function handleClose() {
    if (busy) return;
    setOpen(false);
    focusNext.current = () => openButton.current?.focus();
  }

  // The field was disabled while the check ran, so focus goes back to it with the message.
  function refuse(message: string) {
    setAddressError(message);
    focusNext.current = () => addressField.current?.focus();
  }

  // Each new step moves focus to its heading, so the step is read before any Button is pressed.
  function goTo(next: Step) {
    setStep(next);
    focusNext.current = () => stepHeading.current?.focus();
  }

  // 'Continue' checks the address. Nothing is connected yet.
  function handleContinue() {
    if (busy || typed === '') return;
    setAddressError('');
    const host = hostOf(typed);
    if (!/^https:\/\/[^\s/]+\.[^\s/]+/.test(typed)) {
      refuse('Enter a full address that starts with https://, like https://tools.example.com/mcp.');
      return;
    }
    const twin = servers.find((s) => s.host === host);
    if (twin) {
      refuse(`This server is already connected as ${twin.name}.`);
      return;
    }
    later(() => {
      // The example decides by the first word of the host. Type 'down.' or 'www.' to see a check fail,
      // and 'open.' for a server that asks for no login.
      if (host.startsWith('down.')) return refuse('Nothing answered at this address. Check it for typos, or try again in a minute.');
      if (host.startsWith('www.')) return refuse('This address answered, but not as a tool server. Ask whoever runs the server for its address.');
      goTo(host.startsWith('open.') ? 'review' : 'login');
    });
  }

  // Stands in for the server's own login page. A real app sends the browser there and reads the answer when it comes back.
  function handleLogin() {
    if (busy) return;
    later(() => goTo('review'));
  }

  function handleConnect() {
    if (busy) return;
    later(() => {
      const row = { id: `server-${servers.length + 1}`, name: found.name, host: hostOf(typed) };
      setServers((list) => [...list, row]);
      setOpen(false);
      // The new server shows in the list, so no toast. Focus goes to its Manage Tools.
      focusNext.current = () => manageButtons.current[row.id]?.focus();
    });
  }

  const submit = step === 'address' ? handleContinue : step === 'login' ? handleLogin : handleConnect;
  const submitLabel = step === 'address' ? 'Continue' : step === 'login' ? 'Log In' : 'Connect';

  return (
    <Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Cluster justify="between">
            <Heading level={1} size="h5">Tool servers</Heading>
            {canAdd && <Button ref={openButton} size="small" type="primary" state="enabled" label="Connect Tool Server" decoIcon={Plus} onClickButton={handleOpen} />}
          </Cluster>
          <Paragraph tone="secondary" size="body2" measure="none">A tool server gives Acme Agent more tools, such as a search of your CRM. It speaks the Model Context Protocol (MCP).</Paragraph>
        </Stack>
        {/* One line says why there is no Button, and who can connect a server. */}
        {!canAdd && <Alert type="info" variant="inline" message="Only admins can connect a tool server. Your admin is Dana Lee." autoDismiss={false} />}
        <TableContainer stackOnPhone>
          {servers.map((s) => (
            <TableRow key={s.id}>
              <TableCell width="36px" lead><Icon icon={Server} size="small" color="secondary" /></TableCell>
              <TableCell>
                <Stack gap="small">
                  <Heading level={2} size="subtitle1">{s.name}</Heading>
                  <Cluster gap="small">
                    <Tag variant="dot" size="small" label="Connected" />
                  </Cluster>
                </Stack>
              </TableCell>
              {/* 'Manage Tools' opens the case 'Tools of a connected server'. */}
              <TableCell width="140px" align="right">
                <Cluster justify="end">
                  <Button ref={(el: Focusable) => { manageButtons.current[s.id] = el; }} size="small" type="secondary" state="enabled" label="Manage Tools" aria-label={`Manage tools of ${s.name}`} href={`/settings/tool-servers/${s.id}`} />
                </Cluster>
              </TableCell>
            </TableRow>
          ))}
        </TableContainer>
      </Stack>

      <Modal
        isOpen={open}
        size="small"
        initialFocus="body"
        title="Connect Tool Server"
        onClose={handleClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={busy ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose} />
            <Button size="small" type="primary" state={step === 'address' && typed === '' ? 'disabled' : 'enabled'} label={submitLabel} loading={busy} onClickButton={submit} />
          </>
        }
      >
        {step === 'address' && (
          // The Form lets Enter in the field continue too.
          <Form aria-label="Connect tool server" onSubmit={handleContinue}>
            <TextField
              ref={addressField}
              id="tool-server-connect-address"
              label="Server address"
              type="url"
              autoComplete="off"
              spellCheck={false}
              placeholder="https://tools.example.com/mcp"
              helperText="Paste the address from the server's setup page. Nothing is connected until you have seen its tools."
              value={address}
              disabled={busy}
              error={Boolean(addressError)}
              errorText={addressError}
              onChange={(e) => { setAddress(e.target.value); setAddressError(''); }}
            />
          </Form>
        )}
        {step === 'login' && (
          <Stack gap="small">
            <Heading ref={stepHeading} tabIndex={-1} level={3} size="subtitle1">{found.name} asks you to log in</Heading>
            <Paragraph size="body2" measure="none">You will go to {found.loginHost} and come back here. Acme never sees your password.</Paragraph>
          </Stack>
        )}
        {step === 'review' && (
          <Stack gap="large">
            <Stack gap="small">
              <Heading ref={stepHeading} tabIndex={-1} level={3} size="subtitle1">{found.name} offers {found.tools.length} tools</Heading>
              <Paragraph mono size="caption" tone="secondary" measure="none">{hostOf(typed)}</Paragraph>
            </Stack>
            {/* One block per tool, in the server's own words. */}
            <Stack gap="large">
              {found.tools.map((t) => (
                <Stack key={t.name} gap="small">
                  <Paragraph size="body2" measure="none">{t.name}</Paragraph>
                  <Paragraph size="body2" tone="secondary" measure="none">{t.does}</Paragraph>
                </Stack>
              ))}
            </Stack>
            <Paragraph size="body2" tone="secondary" measure="none">
              The server wrote these lines. Acme Agent will use these tools for everyone in Acme, with your {found.short} login. A tool that only reads starts on Allow. A risky tool starts on Ask.
            </Paragraph>
          </Stack>
        )}
      </Modal>
    </Center>
  );
}
