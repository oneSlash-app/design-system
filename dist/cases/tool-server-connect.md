# Connect a tool server

A person adds a tool server, a server that speaks the Model Context Protocol (MCP), so the agent can use its tools.

For: an app, an agent

## Do

- Keep tool servers apart from the case 'Integrations'. An integration brings data into the product. A tool server gives the agent tools.
- Open a Modal titled 'Connect Tool Server' from a Button with the same words. Ask for one thing, 'Server address', in a `TextField` with `type="url"` inside a `Form`.
- Keep 'Continue' `state="disabled"` while the field is empty, as the case 'Create modal' does. 'Continue' checks the address and connects nothing yet.
- Show a problem with the address under the field, as the rule 'A form error shows next to the problem' says, and say what to do: 'Enter a full address that starts with https://, like https://tools.example.com/mcp.'
- Say which of three things went wrong when the check fails: nothing answered, something answered that is not a tool server, or the server is already connected. Keep what the person typed.
- Show `loading` on 'Continue' while the check runs, keep its label and disable the field. Put focus back in the field when the check fails.
- Send the person to the server's own page when it asks for a login. Say where they go and that they come back: 'You will go to northwind.example and come back here.'
- Leave the login page to the server. When the server is your own product, draw that page as the case 'OAuth consent' says.
- Show what the server says it can do before anything is connected: its name, its address, and every tool with one line on what it does. Say that the words are the server's.
- Mark each risky tool in the list as the case 'What an agent may do' does: 'Risky: it deletes a contact for good.'
- Say how the tools start: a tool that only reads starts on 'Allow', and a risky tool starts on 'Ask'.
- Say whose login the agent will use, and for whom: 'Acme Agent will use these tools for everyone in Acme, with your Northwind login.'
- Put 'Cancel' first and 'Connect' second. 'Connect' is `loading` while it runs and keeps its label. Escape and a click outside mean Cancel, except while a request runs.
- Move focus to the heading of each new step in the Modal, so a screen reader reads the step and Enter cannot connect a server unread.
- Close the Modal when the server is connected and show it in the list with its status, as the case 'Status of a connected source' says. Show no toast.
- Move focus to the new row's 'Manage Tools'. It opens the case 'Tools of a connected server', where each tool is set.
- List known servers one per row, as the case 'Integrations' lists providers: an icon, a name, one line on what its tools do, and 'Connect' named for the row: 'Connect Northwind CRM'.
- Offer 'Connect by Address' under a list of known servers, for a server the list does not have.
- Let only an admin connect a server, since everyone's agent gets its tools. Show other people the list with no 'Connect', and one line that says who can, as the case 'No access' says.
- Give the list `TableContainer stackOnPhone`. On a phone each row stacks, with its Button last, so nothing scrolls sideways.
- Follow the case 'Setup for your own agent' when a person's own agent uses the product.

## Don't

- Do not connect a server before the person has seen its tools.
- Do not ask the person to paste a token when the server offers a login. A pasted token belongs in the case 'API keys', shown once and never again.
- Do not show the server's raw error, such as 'fetch failed' or a status code. Say what happened in plain words.
- Do not offer a 'Test Connection' Button beside the field. 'Continue' is the test.
- Do not accept an address that does not start with https://, or one on a private network.
- Do not draw the server's login page inside the Modal.
- Do not write the tools' lines yourself. They are the server's words, and the person should know it.
- Do not label a running Button 'Connecting…' or 'Testing…'.

## Option: Add by address

Use when: A person has the address of a server and types or pastes it.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Form`, `Heading`, `Icon`, `Modal`, `Paragraph`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `Tag`, `TextField`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Server } from 'lucide-react';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Alert from 'oneslash-design-system/components/alert';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import Icon from 'oneslash-design-system/components/icon';
import Tag from 'oneslash-design-system/components/tag';
import Form from 'oneslash-design-system/components/form';
import TextField from 'oneslash-design-system/components/textField';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;
type Step = 'address' | 'login' | 'review';
type ServerRow = { id: string; name: string; host: string };
type Tool = { name: string; does: string; risky?: boolean };

const firstServers: ServerRow[] = [{ id: 'harbor', name: 'Harbor Docs', host: 'tools.harbor.example' }];

// What the server at the address said about itself. A real app reads the name and the tools from the server.
const found = {
  name: 'Northwind CRM',
  short: 'Northwind',
  loginHost: 'northwind.example',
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
  const [address, setAddress] = useState('https://tools.northwind.example/mcp');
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
            {canAdd && <Button ref={openButton} size="small" type="primary" state="enabled" label="Connect Tool Server" decoIcon="Plus" onClickButton={handleOpen} />}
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
```

## Option: Pick from a list

Use when: The product knows a set of servers, so most people never type an address.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Heading`, `Icon`, `Modal`, `Paragraph`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `Tag`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Activity, FileText, Receipt, Users } from 'lucide-react';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Alert from 'oneslash-design-system/components/alert';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import Icon from 'oneslash-design-system/components/icon';
import Tag from 'oneslash-design-system/components/tag';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple use a sheet with a `Form` and a `TextField` with `.keyboardType(.URL)` and `.textContentType(.URL)`. Open the server's login in `ASWebAuthenticationSession`, never in a web view of your own. On Android use a Custom Tab for the login.
