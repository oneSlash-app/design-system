# List and detail

A person opens an item from a list, such as a message or a report, and reads or acts on it.

For: an app

## Do

- Follow the rule 'On a phone, a sidebar opens as a drawer and a list opens its detail'.
- Use `SettingsLayout` with `navWidth="wide"` and an `ItemList` for the list. From `md`, Up and Down open the next item; on a phone they move focus and Enter opens.
- Give the open item an address that can be shared and reloaded, and pass its id to `ItemList` as `selectedId`. That marks its row as the current one.
- Replace the address on a move with the arrows, so Back leaves the list instead of stepping through every item.
- Keep one item open at all times from `md` up, the first at the start.
- Name the row with the sender or the title, and put the subject or the summary in `secondLabel`.
- Show the list first on a phone, then the detail alone with a Back Button named for the list: 'Back to Inbox'. Pass it as `back` of `SettingsLayout`.
- Title the page with a level 1 heading, such as 'Inbox'. The open item's title is a level 2 heading.
- Make each row of a list of long items a link to a page of its own. Put 'Back to Reports' in the page's `TitleBar` as `back`.
- Let 'Back to Reports' call the router's `back()` when the person came from the list, so the list keeps its scroll. Otherwise link to the list's address.
- After the person acts on an item, such as Archive, open the next one.
- Follow the case 'Arrival at a linked item' when a link opens one item.

## Don't

- Do not show the list and the detail together on a phone.
- Do not leave the detail empty with nothing open on a wide screen. Open the first item.
- Do not keep the open item only in state. Give it an address.
- Do not name the Back Button 'Back'. Name the list it goes to.
- Do not use a split for long items that need the whole width.

## Option: List beside the detail

Use when: The person works down the list, one item after another, such as an inbox.

Uses: `Button`, `Cluster`, `Heading`, `ItemList`, `PageShell`, `Paragraph`, `SettingsLayout`, `Stack`

```tsx
'use client';
import { useState } from 'react';
import { ChevronLeft, Reply } from 'lucide-react';
import ItemList from 'oneslash-design-system/components/itemList';
import { SettingsLayout } from 'oneslash-design-system/components/settingsSection';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import PageShell from 'oneslash-design-system/components/pageShell';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

type Message = { id: string; from: string; subject: string; time: string; body: string[] };

const messages: Message[] = [
  { id: 'launch-plan', from: 'Ben Carter', subject: 'Launch plan is ready', time: '9:12 AM', body: ['The plan is in the shared folder. It covers the announcement, the pricing page and the support hand-off.', 'Can you read the pricing part before noon? Omar Reyes is waiting on it.'] },
  { id: 'new-screens', from: 'Omar Reyes', subject: 'New screens for Friday', time: '8:40 AM', body: ['I added the new home page screens. The sign-up form now sits above the pricing table.', 'Tell me what to change by Thursday.'] },
  { id: 'invoice', from: 'Ben Carter', subject: 'Invoice for October', time: 'Yesterday', body: ['The invoice for October is attached. It includes the three new seats.'] },
  { id: 'offsite', from: 'Omar Reyes', subject: 'Team offsite in March', time: 'Monday', body: ['I found two dates for the offsite. Please say which one works for you.'] },
];

export default function MasterDetailSplit() {
  // One message is always open, the first at the start.
  const [openId, setOpenId] = useState(messages[0].id);
  // On a phone the list is the screen until a message is chosen, and Back returns to it.
  const [showDetail, setShowDetail] = useState(false);

  // A real app passes the router from its framework, such as Next's useRouter(), and reads the open message from its
  // address, so it can be shared and reloaded. Here both set the open message.
  const router = {
    push: (url: string) => setOpenId(url.split('/').pop() ?? messages[0].id),
    replace: (url: string) => setOpenId(url.split('/').pop() ?? messages[0].id),
  };

  const message = messages.find((m) => m.id === openId) ?? messages[0];

  // From md, Up and Down open the next message and focus follows. On a phone they move focus, and Enter opens.
  const list = (
    <ItemList
      id="master-detail-split"
      aria-label="Messages"
      items={messages.map((m) => ({ id: m.id, label: m.from, secondLabel: m.subject }))}
      selectedId={message.id}
      onSelect={(id, how) => {
        // A move with the arrows replaces the address, so Back leaves the list instead of stepping through every message.
        // With `href` rows, the link itself pushes on a click, so call only `replace`, on a keyboard move.
        if (how === 'keyboard') router.replace(`/inbox/${id}`);
        else router.push(`/inbox/${id}`);
        setShowDetail(true);
      }}
    />
  );

  return (
    <PageShell>
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Inbox</Heading>
        <SettingsLayout
          navWidth="wide"
          nav={list}
          showContent={showDetail}
          back={<Button size="small" type="tertiary" state="enabled" decoIcon={ChevronLeft} label="Back to Inbox" onClickButton={() => setShowDetail(false)} />}
        >
          <Stack gap="small">
            <Heading level={2} size="h6">{message.subject}</Heading>
            <Paragraph tone="secondary" size="body2" measure="none">{message.from}, {message.time}</Paragraph>
          </Stack>
          <Stack gap="medium">
            {message.body.map((paragraph) => (
              <Paragraph key={paragraph} measure="none">{paragraph}</Paragraph>
            ))}
          </Stack>
          <Cluster>
            <Button size="medium" type="primary" state="enabled" label="Reply" decoIcon={Reply} />
          </Cluster>
        </SettingsLayout>
      </Stack>
    </PageShell>
  );
}
```

## Option: List, then a page for each item

Use when: Each item is long and has its own address, such as a report.

Uses: `Button`, `Heading`, `MenuItem`, `Navigation`, `PageShell`, `Paragraph`, `Stack`, `TitleBar`

```tsx
'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import PageShell from 'oneslash-design-system/components/pageShell';
import { Stack } from 'oneslash-design-system/components/layout';

type Report = { id: string; title: string; summary: string; body: string[] };

const reports: Report[] = [
  {
    id: 'q3-review',
    title: 'Q3 review',
    summary: 'Revenue, churn and what changed since June.',
    body: [
      'Revenue grew 12 percent over the quarter, led by the new team plan. Churn fell to 2.1 percent.',
      'Support tickets about sign-up dropped by a third after the new form shipped in August.',
      'The main risk is the pricing page, which still sends people to a contact form. Ben Carter owns the fix.',
    ],
  },
  {
    id: 'hiring-plan',
    title: 'Hiring plan',
    summary: 'Roles to open next half, and why.',
    body: [
      'Two roles open in January: a designer for the web app and a support lead.',
      'Omar Reyes will write both job posts. Dana Lee approves the budget on Monday.',
    ],
  },
  {
    id: 'roadmap',
    title: 'Roadmap',
    summary: 'What ships, in order, through March.',
    body: [
      'The mobile app and the new billing page ship first. Integrations follow in February.',
      'Each item lists its owner, its date and what must be true before it starts.',
    ],
  },
];

export default function MasterDetailListThenPage() {
  const [openId, setOpenId] = useState<string | null>(null);
  const report = reports.find((r) => r.id === openId);

  // A real app goes to the page's address. Back calls the router's back() when the person came from the list, so the list keeps its scroll,
  // and otherwise links to the list's address. The example swaps the view.
  if (report) {
    return (
      <PageShell>
        <Stack gap="large">
          <TitleBar
            title={report.title}
            back={<Button size="small" type="tertiary" state="enabled" decoIcon={ChevronLeft} label="Back to Reports" onClickButton={() => setOpenId(null)} />}
          />
          {report.body.map((paragraph) => (
            <Paragraph key={paragraph} measure="body">{paragraph}</Paragraph>
          ))}
        </Stack>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <Stack gap="large">
        <Heading level={1} size="h5">Reports</Heading>
        <Navigation aria-label="Reports">
          {reports.map((r) => (
            <MenuItem
              key={r.id}
              size="medium"
              label={r.title}
              secondLabel={r.summary}
              iconRight={ChevronRight}
              href={`/reports/${r.id}`}
              onClick={(event: { preventDefault: () => void }) => {
                event.preventDefault();
                setOpenId(r.id);
              }}
            />
          ))}
        </Navigation>
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple use a `NavigationSplitView` with a list and a detail. On iPhone it shows the list, then pushes the detail with the system back button. On Android use a list-detail layout that shows one pane on a phone.
