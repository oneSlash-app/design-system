'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Surface from '../../components/surface';
import SectionIntro from '../../components/sectionIntro';
import Accordion from '../../components/accordion';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import CopyField from '../../components/copyField';
import Link from '../../components/link';
import { PageSection, Stack } from '../../components/layout';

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
