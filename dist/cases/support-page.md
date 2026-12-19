# Support page

Someone who already has the product is stuck, and looks for an answer or a person to ask.

For: a marketing site

## Do

- Pick this page for people who have the product. For what a visitor asks before they sign up, use the case 'FAQ'. For a visitor who wants to reach the person behind a site, use the case 'Contact page'.
- Put the address first, in a `Surface` right under a `PageHeader` with `level={1}` and the title 'Support'. Make the address itself the words of a `Link` with `mailto:`, then add a `CopyField` under it, so a person with no mail app can copy it.
- Say how long a reply takes, beside the address: 'We answer within two working days.' Give a time you can keep.
- Say what to include, in a `List` under the address: what the person did and saw, the app version or the browser, and the phone or computer with the version of its system. Then the first reply can help, and does not have to ask.
- Name a question by what the person sees, in their own words: 'My messages stopped loading', not 'Connection issues'. These are problems, so they need no question mark.
- Write each answer as steps or a fact, in four short sentences at most. Name pages and Buttons with the words the app shows.
- Put the questions under a `SectionIntro` with the name 'Common questions', in an `Accordion` with `look="boxed"`, `icon="plus"`, `grow` and `headingLevel={3}`. Keep `multiple` on, its default, so a person can keep two answers open while they try the steps.
- Add `linkable` to the Accordion, so each answer has a link, such as `#support-page-list-cancel`. A reply by email can then send a person to the one answer they need.
- Keep to about six questions, with the problem most people have first.
- End with a line that links to the privacy policy, because a message to support can hold personal details.

## Don't

- Do not ask for a login to get help. A person who cannot log in needs this page too.
- Do not put the address only at the end. A person who finds no answer should not have to look for it.
- Do not repeat the sales FAQ, such as 'Is there a yearly price?'. People here already have the product.
- Do not use `<details>`, which has no heading and no link to one answer. Use `Accordion`, as the case 'FAQ' says.

## Example: An address, then questions in boxes

Uses: `Accordion`, `CopyField`, `Link`, `List`, `PageHeader`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`, `Surface`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Surface from 'oneslash-design-system/components/surface';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Accordion from 'oneslash-design-system/components/accordion';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import CopyField from 'oneslash-design-system/components/copyField';
import Link from 'oneslash-design-system/components/link';
import { PageSection, Stack } from 'oneslash-design-system/components/layout';

// Made-up problems with Acme, the most common first. A real page uses the ones people write about, and the words the app shows.
const questions = [
  { id: 'loading', title: 'My messages stopped loading', content: 'Reload the page, or close the app and open it again. If Acme says you are offline, check your internet connection. Messages you send while offline go out when you are back.' },
  { id: 'password', title: 'The email to reset my password did not come', content: 'Look in your spam folder first. Then check that the address on the page is the one you use for Acme, and choose Send Again. We send a link only to an address that has an account.' },
  { id: 'phone', title: 'My phone does not show new mentions', content: 'Open Settings, then Notifications, and turn on Push on your phone. Then open the settings of the phone and check that Acme may send notifications.' },
  { id: 'connected', title: 'A connected tool stopped updating', content: 'Open Settings, then Integrations, and find the tool. If it says Needs reconnect, choose Reconnect and log in to that tool again. If it says Not responding, choose Try Again. If you cannot do this, ask an admin.' },
  { id: 'agent', title: 'The agent stopped answering', content: 'Your workspace may have used all its AI agent responses for the month. Open Settings, then Billing, to see how many it used. They start again on the 1st of each month.' },
  { id: 'cancel', title: 'I cannot find where to cancel my plan', content: 'Open Settings, then Billing, and choose End Plan at the end of the page. Only an admin can do this. If you pay through an app store, cancel in the settings of that store, on the device that bought the plan.' },
];

export default function SupportPageQuestions() {
  return (
    <PageShell>
      <Stack gap="giant">
        <Stack gap="xxlarge">
          <PageHeader level={1} title="Support" lede="Something is not working? Write to us, or look for your problem below." />
          {/* The address comes first. The link opens the person's own mail app. */}
          <Surface padding="medium">
            <Stack gap="large">
              <Paragraph>Write to <Link href="mailto:help@acme.example">help@acme.example</Link>. We answer within two working days.</Paragraph>
              {/* For a person with no mail app: copy the address. */}
              <CopyField id="support-page-address" label="Email address" value="help@acme.example" />
              <Paragraph>Tell us:</Paragraph>
              <List
                marker="dot"
                size="body1"
                items={['What you did, and what you saw.', 'The app version, such as 2.4, or the browser you use.', 'Your phone or computer, and the version of its system.']}
              />
            </Stack>
          </Surface>
        </Stack>
        <PageSection gap="xxlarge">
          <SectionIntro id="support-page-questions" name="Common questions" />
          {/* The section's heading is an h2, so each question is an h3. A link such as #support-page-list-cancel opens that answer.
              More than one can stay open, so a person can try the steps of two answers. */}
          <Accordion
            id="support-page-list"
            look="boxed"
            icon="plus"
            grow
            linkable
            headingLevel={3}
            items={questions.map((q) => ({ id: q.id, title: q.title, content: <Paragraph tone="secondary">{q.content}</Paragraph> }))}
          />
        </PageSection>
        {/* A real page links to its own privacy policy. */}
        <Paragraph tone="secondary">Our <Link href="#privacy">privacy policy</Link> says what we keep about you, and for how long.</Paragraph>
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple use a `Link` with a `mailto:` address over a `List` of `DisclosureGroup` rows. On Android open the mail app with `ACTION_SENDTO`, and use a list with expandable rows. The app knows its own version and the system version, so put both in the message for the person.
