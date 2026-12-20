'use client';
import { useState } from 'react';
import { Share2 } from 'lucide-react';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Alert from '../../components/alert';
import CopyField from '../../components/copyField';
import List from '../../components/list';
import Tag from '../../components/tag';
import Button from '../../components/button';
import UserImage from '../../components/userImage';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app reads these from the server and the signed-in person. Here Dana Lee can only view the report.
const youId = 'dana';
const reportName = 'Q3 report';
const reportLink = 'https://acme.example/reports/q3';

const people = [
  { id: 'ben', name: 'Ben Carter', email: 'ben@acme.example', level: 'Owner' },
  { id: 'omar', name: 'Omar Reyes', email: 'omar@acme.example', level: 'Can edit' },
  { id: 'dana', name: 'Dana Lee', email: 'dana@acme.example', level: 'Can view' },
];

export default function ShareDialogViewOnly() {
  // Opens on the Modal, as if the person just chose Share.
  const [open, setOpen] = useState(true);

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Q3 report</Heading>
          {/* 'Share' stays for a person who cannot share: they can still see who has access and copy the link. */}
          <Button size="small" type="secondary" state="enabled" label="Share" decoIcon={Share2} onClickButton={() => setOpen(true)} />
        </Cluster>
        <Paragraph measure="none">Revenue, new accounts and churn for July to September.</Paragraph>
      </Stack>
      <Modal
        isOpen={open}
        size="medium"
        title="Share Report"
        secondTitle={reportName}
        onClose={() => setOpen(false)}
        actions={<Button size="small" type="primary" state="enabled" label="Done" onClickButton={() => setOpen(false)} />}
      >
        {/* One line says who can change it. There is no field, no Select and no Remove. */}
        <Alert type="info" variant="inline" autoDismiss={false} message="Only the owner can change who has access. The owner is Ben Carter." />
        <Stack gap="medium">
          <Stack gap="small">
            <Heading level={3} size="subtitle1">People with access</Heading>
            <Paragraph size="body2" tone="secondary" measure="none">{people.length} people have access.</Paragraph>
          </Stack>
          <List
            items={people.map((p) => (
              <Cluster key={p.id} justify="between" gap="small">
                <Cluster gap="small">
                  <UserImage userHandle={p.name} size={28} decorative />
                  <Stack gap="small">
                    <Cluster gap="small">
                      {p.name}
                      {p.id === youId && <Tag variant="textOnly" size="small" label="You" />}
                    </Cluster>
                    <Paragraph tone="secondary" size="caption" measure="none">{p.email}</Paragraph>
                  </Stack>
                </Cluster>
                {p.level}
              </Cluster>
            ))}
          />
        </Stack>
        <Stack gap="medium">
          <Heading level={3} size="subtitle1">Link</Heading>
          <Paragraph size="body2" tone="secondary" measure="none">The link opens the report only for the people above.</Paragraph>
          <CopyField id="share-dialog-view-only-link" label="Link to this report" value={reportLink} />
        </Stack>
      </Modal>
    </Center>
  );
}
