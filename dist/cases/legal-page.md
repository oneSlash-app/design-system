# Legal page

A person reads the terms or the privacy policy to find one answer in it, or reads all of it before they agree.

For: a marketing site

## Do

- Put an info `Alert` first with the words 'Sample text. This is not a real agreement.' on any page whose text is an example. Set `autoDismiss={false}`, so it stays. A real page has no such line and uses text written for the company.
- Use `PageHeader` with `level={1}`: one level 1 title, 'Terms of service' or 'Privacy policy', and `facts` with 'Last updated' 'Nov 16, 2026'. The date is the date of the text, not of the last deploy.
- Number the sections as level 2 headings: '1. Using Acme'. Give each an `id`, in the same order as the list beside the page, if there is one. `PageShell` gives it a scroll margin under a sticky header only when it has an `aside`, as `sections` does. In `plain` a link to a section can land behind that header.
- In `sections`, put `OnThisPage` in the `aside` of `PageShell`, as the case 'On this page' says, with the same labels as the headings.
- Write paragraphs and `List`s at reading width, one idea to a paragraph. Use `marker="dot"` for what a term covers and `marker="number"` for steps in order.
- Name who the text is between, once, in the first section: 'Acme' and 'you'.
- End with a Contact section that names `help@acme.example` as the only address.
- Leave every section open. A person finds a word with find in page, and a closed panel hides what they look for.

## Don't

- Do not put the sections in an accordion. Find in page does not search closed panels.
- Do not set each section in a card. A long text reads best in one column, with the headings doing the work.
- Do not copy the text of another company. A real page uses text a lawyer wrote for the company.
- Do not write a date without a year, or only "recently updated".
- In `sections`, do not rely on the list of sections to make the page readable. It sits beside the page from the `xl` breakpoint, and a phone reads in order.

## Option: Numbered sections with a list beside them

Use when: Terms or a privacy policy, which a person searches for one answer.

Uses: `Alert`, `Heading`, `List`, `OnThisPage`, `PageHeader`, `PageShell`, `Paragraph`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import OnThisPage from 'oneslash-design-system/components/onThisPage';
import Alert from 'oneslash-design-system/components/alert';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import { Stack } from 'oneslash-design-system/components/layout';

// Generic sample text for a made-up service. A real page uses text written for the company.
const sections = [
  { id: 'legal-page-using', title: '1. Using Acme' },
  { id: 'legal-page-accounts', title: '2. Your account' },
  { id: 'legal-page-content', title: '3. Your content' },
  { id: 'legal-page-rules', title: '4. Rules of use' },
  { id: 'legal-page-ending', title: '5. Deleting your account' },
  { id: 'legal-page-contact', title: '6. Contact' },
];

const items = sections.map(({ id, title }) => ({ id, label: title }));

export default function LegalPageSections() {
  return (
    <PageShell aside={<OnThisPage items={items} />}>
      <Stack gap="giant">
        <Alert type="info" variant="inline" message="Sample text. This is not a real agreement." autoDismiss={false} />
        <PageHeader level={1} title="Terms of service" facts={[{ label: 'Last updated', value: 'Nov 16, 2026' }]} />
        <Stack gap="xxlarge">
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-using">1. Using Acme</Heading>
            <Paragraph>These terms are between Acme and you. When you use the service, you agree to them. If you use it for a team, you say you may agree for that team.</Paragraph>
            <Paragraph>We may change the service and these terms. We tell you before a change that matters to you.</Paragraph>
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-accounts">2. Your account</Heading>
            <Paragraph>You keep your login details to yourself and tell us when you think someone else knows them. You answer for what happens under your account.</Paragraph>
            <List marker="dot" size="body1" items={['Give true details when you sign up.', 'Use one account for yourself.', 'Tell us if you lose access.']} />
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-content">3. Your content</Heading>
            <Paragraph>What you write and upload stays yours. You let us store it and show it to the people you choose, so the service can work.</Paragraph>
            <Paragraph>You can export your content or delete it at any time. Deleted content leaves our systems within 30 days.</Paragraph>
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-rules">4. Rules of use</Heading>
            <Paragraph>Use Acme only for lawful work, and treat other people with respect. Do not:</Paragraph>
            <List marker="dot" size="body1" items={['Break the law or ask others to.', 'Try to get into accounts that are not yours.', 'Send what harms the service or the people on it.']} />
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-ending">5. Deleting your account</Heading>
            <Paragraph>You can delete your account at any time from your settings. We may close it if you break these terms, and we tell you why when we do.</Paragraph>
            <List marker="number" size="body1" items={['Open Settings and choose Delete Account.', 'Confirm, and the account is deleted.', 'Export your content first if you want to keep it.']} />
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-contact">6. Contact</Heading>
            <Paragraph>Write to help@acme.example with any question about these terms.</Paragraph>
          </Stack>
        </Stack>
      </Stack>
    </PageShell>
  );
}
```

## Option: Numbered sections in one column

Use when: The text is short, up to about five sections.

Uses: `Alert`, `Heading`, `List`, `PageHeader`, `PageShell`, `Paragraph`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Alert from 'oneslash-design-system/components/alert';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import { Stack } from 'oneslash-design-system/components/layout';

// Generic sample text for a made-up service. A real page uses text written for the company.
export default function LegalPagePlain() {
  return (
    <PageShell>
      <Stack gap="giant">
        <Alert type="info" variant="inline" message="Sample text. This is not a real agreement." autoDismiss={false} />
        <PageHeader level={1} title="Privacy policy" facts={[{ label: 'Last updated', value: 'Nov 16, 2026' }]} />
        {/* Five short sections in one column, with no list beside them. The headings still have ids, so a section has an address.
            With no aside, PageShell gives them no scroll margin, so under a sticky header a link can land behind it. */}
        <Stack gap="xxlarge">
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-keep">1. What we keep</Heading>
            <Paragraph>This policy is between Acme and you. We keep what you give us and a little about how you use the service.</Paragraph>
            <List marker="dot" size="body1" items={['Your name and email address.', 'The notes and messages you write.', 'The pages you open, so we can fix what breaks.']} />
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-why">2. Why we keep it</Heading>
            <Paragraph>We use it to run Acme, to keep it safe and to tell you about changes that matter to you. We do not sell it.</Paragraph>
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-sharing">3. Who sees it</Heading>
            <Paragraph>The people you choose see your notes and messages. A few companies help us run the service, such as the one that stores files. They may use your data only for that work.</Paragraph>
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-time">4. How long we keep it</Heading>
            <Paragraph>We keep it while your account is open. When you delete your account, your content leaves our systems within 30 days.</Paragraph>
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-contact">5. Contact</Heading>
            <Paragraph>Write to help@acme.example to see, fix or delete what we keep about you.</Paragraph>
          </Stack>
        </Stack>
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple open the text in an `SFSafariViewController`, so the address is the real one. On Android open it in a Custom Tab.
