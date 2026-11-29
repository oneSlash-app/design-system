'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import OnThisPage from '../../components/onThisPage';
import Alert from '../../components/alert';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import { Stack } from '../../components/layout';
// Generic sample text for a made-up service. A real page uses text written for the company.
var sections = [
    { id: 'legal-page-using', title: '1. Using Acme' },
    { id: 'legal-page-accounts', title: '2. Your account' },
    { id: 'legal-page-content', title: '3. Your content' },
    { id: 'legal-page-rules', title: '4. Rules of use' },
    { id: 'legal-page-ending', title: '5. Deleting your account' },
    { id: 'legal-page-contact', title: '6. Contact' },
];
var items = sections.map(function (_a) {
    var id = _a.id, title = _a.title;
    return ({ id: id, label: title });
});
export default function LegalPageSections() {
    return (<PageShell aside={<OnThisPage items={items}/>}>
      <Stack gap="giant">
        <Alert type="info" variant="inline" message="Sample text. This is not a real agreement." autoDismiss={false}/>
        <PageHeader level={1} title="Terms of service" facts={[{ label: 'Last updated', value: 'Nov 16, 2026' }]}/>
        <Stack gap="xxlarge">
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-using">1. Using Acme</Heading>
            <Paragraph>These terms are between Acme and you. When you use the service, you agree to them. If you use it for a team, you say you may agree for that team.</Paragraph>
            <Paragraph>We may change the service and these terms. We tell you before a change that matters to you.</Paragraph>
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-accounts">2. Your account</Heading>
            <Paragraph>You keep your login details to yourself and tell us when you think someone else knows them. You answer for what happens under your account.</Paragraph>
            <List marker="dot" size="body1" items={['Give true details when you sign up.', 'Use one account for yourself.', 'Tell us if you lose access.']}/>
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-content">3. Your content</Heading>
            <Paragraph>What you write and upload stays yours. You let us store it and show it to the people you choose, so the service can work.</Paragraph>
            <Paragraph>You can export your content or delete it at any time. Deleted content leaves our systems within 30 days.</Paragraph>
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-rules">4. Rules of use</Heading>
            <Paragraph>Use Acme only for lawful work, and treat other people with respect. Do not:</Paragraph>
            <List marker="dot" size="body1" items={['Break the law or ask others to.', 'Try to get into accounts that are not yours.', 'Send what harms the service or the people on it.']}/>
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-ending">5. Deleting your account</Heading>
            <Paragraph>You can delete your account at any time from your settings. We may close it if you break these terms, and we tell you why when we do.</Paragraph>
            <List marker="number" size="body1" items={['Open Settings and choose Delete Account.', 'Confirm, and the account is deleted.', 'Export your content first if you want to keep it.']}/>
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-contact">6. Contact</Heading>
            <Paragraph>Write to help@acme.example with any question about these terms.</Paragraph>
          </Stack>
        </Stack>
      </Stack>
    </PageShell>);
}
