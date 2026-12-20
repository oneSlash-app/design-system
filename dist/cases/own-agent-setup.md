# Setup for your own agent

The product is a tool server: an agent a person already uses can work with it. The person needs its address and the steps for their agent.

For: a marketing site, an app

## Do

- Say in one sentence what the agent can do: 'Your own agent can search and read your Acme workspace.'
- Show the address in a `CopyField` with `mono` and the `label` 'Server address'. The address is not a secret, so show it whole where it fits.
- Let the field cut the end of a long address on a narrow phone. The 'Copy' Button always copies the whole address, and the field scrolls to the rest.
- Let the `CopyField` say 'Copied' for 2 seconds, only after the clipboard took the text.
- Add a link that reads 'Setup Guide' on a public page, as a `Link` to a page of the same site. It opens in the same tab.
- For `step-cards`, put one step in each `Card` with a `number`, two to four of them, in a `CardGrid` whose `columns` is the number of cards. Put the `CopyField` above the cards, so the first step can point to it. A card holds words only.
- For `flow`, use `CardGrid layout="flow"` with two to four `Card`s in the order a request takes. Put it in a `SiteSection`, which is as wide as the page, so a row of four has room. It draws the arrows and hides them from a screen reader, so each card's words must make sense without them.
- Keep the section a second action of the page, as the rule 'A marketing page asks for one main action, in the same words everywhere' says. The page's primary Button stays 'Sign Up'.
- Put the address in a `SettingsSection` inside the app, with one line that says the agent acts as the person.
- List the steps for each kind of client in an `Accordion` under the address, one item per client, with the first item open. Number the steps in a `List`.
- List only the clients whose steps you ran yourself. Run them again when a client changes its settings.
- Say how the agent proves who it works for: the person logs in to the product when the agent connects. Draw that page as the case 'OAuth consent' says.
- Follow the case 'API keys' when a client can only use a key. The key is made there, shown once and never shown again.
- List the agents that are connected in their own section, titled 'Connected apps', under the section with the address. Each has who connected it and when, and 'Revoke', as the case 'What an agent may do' says.
- Confirm 'Revoke' in the row. Focus moves to 'Cancel' when the confirm opens, and back to 'Revoke' on 'Cancel'. After the app is gone, focus goes to the next row's 'Revoke', or to the one before it on the last row. A toast names it: 'Code editor revoked.'
- Show `EmptyBox` with 'No connected apps' when the last one is revoked, with 'Setup Guide' as its `action`. Focus goes to that Button.
- Follow the case 'Connect a tool server' for the other direction, where the product's own agent uses someone else's server.

## Don't

- Do not ask for a pasted password. The person logs in on a page of the product.
- Do not list a client the steps were not checked on.
- Do not shorten the address by hand, such as with dots in the middle, and do not hide a part of it behind a 'Show' Button. It is not a secret.
- Do not give the section a primary Button on a public page. The page's main action is 'Sign Up'.
- Do not use an icon-only Button to copy the address. `CopyField` has a Button with words.
- Do not revoke an app on the first press.
- Do not draw arrows by hand between boxes, as text or as pictures. `CardGrid layout="flow"` draws them, and the boxes stay a list.
- Do not make a step card or a flow box a link. 'Setup Guide' is the one link of the section.

## Option: Section on a public page

Use when: A public page only tells a visitor that their agent can use the product. The steps live on the guide page, so the section is the address and a link.

Uses: `Button`, `CopyField`, `Link`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `SiteHeader`

```tsx
'use client';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Paragraph from 'oneslash-design-system/components/paragraph';
import CopyField from 'oneslash-design-system/components/copyField';
import Link from 'oneslash-design-system/components/link';
import Button from 'oneslash-design-system/components/button';
import { PageSection } from 'oneslash-design-system/components/layout';

const links = [
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Docs', href: '#docs' },
];

export default function OwnAgentSetupOnASite() {
  return (
    <>
      {/* The page's one main action is 'Sign Up', the only primary Button, as the rule for a marketing page says. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={links}
        phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
        mainId="own-agent-setup-on-a-site-main"
      />
      <PageShell id="own-agent-setup-on-a-site-main" tabIndex={-1}>
        {/* The section for a visitor's own agent. It is a second action of the page: a field to copy and a link that teaches. */}
        <PageSection gap="xlarge">
          <SectionIntro id="own-agent-setup-on-a-site-intro" name="For your agent" statement="Your own agent can search and read your Acme workspace.">
            <Paragraph tone="secondary">Add this address to an agent you already use. It asks you to log in to Acme when it connects.</Paragraph>
          </SectionIntro>
          {/* The address is not a secret, so it is never shortened by hand. On a narrow phone the field may cut its end; 'Copy' takes all of it. 'Copied' shows only once the clipboard took it. */}
          <CopyField id="own-agent-setup-on-a-site-field" label="Server address" value="https://acme.example/mcp" mono />
          {/* A link to a page of this site, in the same tab. */}
          <Paragraph measure="none">
            <Link href="/docs/agents">Setup Guide</Link>
          </Paragraph>
        </PageSection>
      </PageShell>
    </>
  );
}
```

## Option: Section in settings

Use when: A person sets it up inside the app.

Uses: `Accordion`, `Button`, `Center`, `Cluster`, `CopyField`, `EmptyBox`, `Heading`, `List`, `Paragraph`, `SettingsSection`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `Toaster`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Plug } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import CopyField from 'oneslash-design-system/components/copyField';
import Accordion from 'oneslash-design-system/components/accordion';
import List from 'oneslash-design-system/components/list';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// The address is not a secret, so it is never shortened by hand. The agent asks the person to log in to Acme when it connects.
const address = 'https://acme.example/mcp';

// One set of steps per kind of client. Each set was run on that client before it was listed here.
const guides = [
  {
    id: 'desktop',
    title: 'A desktop assistant',
    steps: ['Open the settings of the assistant and choose Tool servers.', 'Choose Add server and paste the address.', 'Log in to Acme when the assistant asks, and choose Allow.'],
  },
  {
    id: 'editor',
    title: 'A code editor',
    steps: ['Open the settings of the editor and search for tool servers.', 'Add a server named Acme and paste the address.', 'Log in to Acme in the browser tab that opens, and choose Allow.'],
  },
];

type Client = { id: string; name: string; connected: string };

const firstClients: Client[] = [
  { id: 'desktop', name: 'Desktop assistant', connected: 'Connected by Dana Lee on Oct 3, 2026' },
  { id: 'editor', name: 'Code editor', connected: 'Connected by Dana Lee on Nov 2, 2026' },
  { id: 'script', name: 'Reporting script', connected: 'Connected by Dana Lee on Nov 9, 2026' },
];

export default function OwnAgentSetupInSettings() {
  const [clients, setClients] = useState(firstClients);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toastIds = useRef<string[]>([]);
  const cancelRevoke = useRef<Focusable>(null);
  const guideButton = useRef<Focusable>(null);
  // Each row's Revoke button by client id, so focus can move to one when the button that had it is gone.
  const revokeButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it stops every request and closes every toast it opened.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // The confirm opens in the row, with focus on 'Cancel', as the case 'What an agent may do' says.
  function askToRevoke(c: Client) {
    setConfirming(c.id);
    focusNext.current = () => cancelRevoke.current?.focus();
  }

  // 'Cancel' goes away with the confirm, so focus goes back to the row's Revoke button.
  function keepClient(c: Client) {
    if (revoking) return;
    setConfirming(null);
    focusNext.current = () => revokeButtons.current[c.id]?.focus();
  }

  function revoke(c: Client) {
    if (revoking) return;
    const at = clients.findIndex((x) => x.id === c.id);
    const neighbor = clients[at + 1] ?? clients[at - 1];
    setRevoking(c.id);
    // Stands in for the request to the server.
    timers.current.push(setTimeout(() => {
      setRevoking(null);
      setConfirming(null);
      setClients((list) => list.filter((x) => x.id !== c.id));
      // The row is gone: focus goes to the next row's Revoke, or the one before it when it was the last.
      // With no app left, it goes to 'Setup Guide' in the empty list.
      focusNext.current = () => (neighbor ? revokeButtons.current[neighbor.id] : guideButton.current)?.focus();
      toastIds.current.push(toast({ type: 'success', message: `${c.name} revoked.` }));
    }, 1200));
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Agents</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Use Acme from an agent you already have.</Paragraph>
        </Stack>

        <SettingsSection id="own-agent-setup-in-settings-address" title="Your own agent" description="Your agent can search and read this workspace as you. Add this address to it.">
          {/* Copied whole with one Button, even where a narrow phone cuts its end in the field. The Button reads 'Copied' for 2 seconds. No password or key is asked for. */}
          <CopyField id="own-agent-setup-in-settings-field" label="Server address" value={address} mono />
          <Paragraph tone="secondary" size="body2" measure="none">The address is not a secret. Your agent asks you to log in to Acme when it connects.</Paragraph>
          {/* The first client's steps are open, so one set of steps shows without a press. */}
          <Accordion
            id="own-agent-setup-in-settings-steps"
            headingLevel={3}
            defaultOpen={[guides[0].id]}
            items={guides.map((g) => ({ id: g.id, title: g.title, content: <List marker="number" size="body2" tone="secondary" items={g.steps} /> }))}
          />
        </SettingsSection>

        <SettingsSection id="own-agent-setup-in-settings-apps" title="Connected apps" description="Agents that use Acme as you. Revoke one to end its access.">
          {clients.length > 0 ? (
            <TableContainer stackOnPhone>
              {clients.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <Stack gap="small">
                      {c.name}
                      <Paragraph size="body2" tone="secondary" measure="none">{confirming === c.id ? `Revoke ${c.name}? It stops working until you connect it again.` : c.connected}</Paragraph>
                    </Stack>
                  </TableCell>
                  {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                  <TableCell width="168px" align="right">
                    {confirming === c.id ? (
                      <Cluster gap="small" justify="end">
                        <Button ref={cancelRevoke} size="small" type="tertiary" state={revoking ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel revoking ${c.name}`} onClickButton={() => keepClient(c)} />
                        <Button size="small" type="primary" color="danger" state="enabled" label="Revoke" aria-label={`Revoke ${c.name}`} loading={revoking === c.id} onClickButton={() => revoke(c)} />
                      </Cluster>
                    ) : (
                      <Cluster justify="end">
                        <Button ref={(el) => { revokeButtons.current[c.id] = el; }} size="small" type="tertiary" state={revoking ? 'disabled' : 'enabled'} label="Revoke" aria-label={`Revoke ${c.name}`} onClickButton={() => askToRevoke(c)} />
                      </Cluster>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableContainer>
          ) : (
            <EmptyBox
              size="small"
              icon={Plug}
              text="No connected apps"
              secondText="An agent you connect with the address above appears here."
              action={<Button ref={guideButton} size="small" type="secondary" state="enabled" label="Setup Guide" href="/docs/agents" />}
            />
          )}
        </SettingsSection>
      </Stack>
    </Center>
  );
}
```

## Option: Numbered cards side by side

Use when: A public page shows the setup itself, in two to four short steps a visitor follows in order, with the address to copy above them.

Uses: `Card`, `CardGrid`, `CopyField`, `Link`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import CopyField from 'oneslash-design-system/components/copyField';
import Card from 'oneslash-design-system/components/card';
import CardGrid from 'oneslash-design-system/components/cardGrid';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import { PageSection } from 'oneslash-design-system/components/layout';

export default function OwnAgentSetupStepCards() {
  return (
    <PageShell>
      {/* A second action of the page: no primary Button here. The page's main action stays 'Sign Up'. */}
      <PageSection gap="xlarge">
        <SectionIntro id="own-agent-setup-step-cards-intro" name="For your agent" statement="Your own agent can search and read your Acme workspace." />
        {/* The address to copy sits over the steps, so the first step can point to it. It is not a secret, so it is never shortened by hand. */}
        <CopyField id="own-agent-setup-step-cards-field" label="Server address" value="https://acme.example/mcp" mono />
        {/* Three numbered steps, side by side from lg and stacked on a phone. A card holds words only, and none is a link. */}
        <CardGrid columns={3}>
          <Card number={1} title="Copy the address" body="Copy the server address above. Anyone may see it." />
          <Card number={2} title="Add it to your agent" body="Open the settings of your agent, choose Add server and paste the address." />
          <Card number={3} title="Log in to Acme" body="Your agent asks you to log in when it connects. Choose Allow." />
        </CardGrid>
        {/* A link to a page of this site, in the same tab. */}
        <Paragraph measure="none">
          <Link href="/docs/agents">Setup Guide</Link>
        </Paragraph>
      </PageSection>
    </PageShell>
  );
}
```

## Option: Boxes with arrows

Use when: A public page explains how the agent reaches the product, in two to four parts, for a visitor who wants to know how it works before setting it up. The steps live on the guide page.

Uses: `Card`, `CardGrid`, `CopyField`, `Link`, `PageShell`, `Paragraph`, `SectionIntro`, `SiteSection`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteSection from 'oneslash-design-system/components/siteSection';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import CopyField from 'oneslash-design-system/components/copyField';
import Card from 'oneslash-design-system/components/card';
import CardGrid from 'oneslash-design-system/components/cardGrid';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import { Stack } from 'oneslash-design-system/components/layout';

export default function OwnAgentSetupFlow() {
  return (
    <PageShell sections>
      {/* A second action of the page: no primary Button here. The page's main action stays 'Sign Up'.
          A SiteSection is as wide as the page, so a row of four boxes has room. */}
      <SiteSection>
        <Stack gap="xlarge">
          <SectionIntro id="own-agent-setup-flow-intro" name="For your agent" statement="Your agent reaches Acme through one address." />
          {/* Four boxes in the order a request takes. One row with arrows from lg, a column with arrows down on a phone.
              The arrows are hidden from a screen reader, which reads the boxes as a list in this order. */}
          <CardGrid layout="flow">
            <Card title="Your agent" body="The agent you already use, on your computer or in your editor." />
            <Card title="The address" body="Your agent sends each request to the server address below." />
            <Card title="Your Acme login" body="You log in to Acme once, when the agent connects, and choose Allow." />
            <Card title="Your workspace" body="The agent searches and reads it as you. It sees only what you can see." />
          </CardGrid>
          {/* The address is not a secret, so it is never shortened by hand. 'Copied' shows only once the clipboard took it. */}
          <CopyField id="own-agent-setup-flow-field" label="Server address" value="https://acme.example/mcp" mono />
          {/* A link to a page of this site, in the same tab. */}
          <Paragraph measure="none">
            <Link href="/docs/agents">Setup Guide</Link>
          </Paragraph>
        </Stack>
      </SiteSection>
    </PageShell>
  );
}
```

## Native

On Apple show the address in a `LabeledContent` row with a 'Copy' `Button` that sets the pasteboard, and each client's steps in a `DisclosureGroup`. On Android show the address in a read-only `OutlinedTextField` with a copy `IconButton` that has a content description.
