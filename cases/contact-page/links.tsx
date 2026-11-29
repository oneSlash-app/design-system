'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Link from '../../components/link';
import CopyField from '../../components/copyField';
import { Stack } from '../../components/layout';

export default function ContactPageLinks() {
  return (
    <PageShell>
      <Stack gap="xxlarge">
        <PageHeader level={1} title="Get in touch" lede="For a role, a project or a question, write to Dana by email. Replies come within two days." />
        <Stack gap="large">
          {/* A mailto link opens the visitor's own mail app. */}
          <Link href="mailto:hello@acme.example">hello@acme.example</Link>
          {/* For a visitor with no mail app: copy the address. */}
          <CopyField id="contact-page-address" label="Email address" value="hello@acme.example" />
        </Stack>
      </Stack>
    </PageShell>
  );
}
