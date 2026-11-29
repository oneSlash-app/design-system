'use client';
import { useState } from 'react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import FileChip from '../../components/fileChip';
import Lightbox, { LightboxThumbnail } from '../../components/lightbox';
import { Center, Cluster, Grid, Stack } from '../../components/layout';

// Two small drawings stand in for the uploaded photos.
const hillside =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23dfe9f2'/%3E%3Ccircle cx='120' cy='32' r='14' fill='%23f2c46d'/%3E%3Cpath d='M0 90 50 60l40 22 30-18 40 24v32H0z' fill='%232f6b4f'/%3E%3C/svg%3E";
const desk =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23efe6da'/%3E%3Crect x='30' y='30' width='100' height='60' rx='6' fill='%23333d47'/%3E%3Crect x='38' y='38' width='84' height='44' rx='2' fill='%2389b4d9'/%3E%3Crect x='20' y='92' width='120' height='6' rx='3' fill='%238a6d4b'/%3E%3C/svg%3E";

const photos = [
  { src: hillside, alt: 'Hero option A, a green hillside under a pale sky with the sun on the right' },
  { src: desk, alt: 'Hero option B, a laptop on a wooden desk, its screen blue' },
];

type Row = { id: string; from: string; at: Date; text: string };

const before: Row = { id: 'm1', from: 'Ben Carter', at: new Date('2026-11-16T11:40:00Z'), text: 'Can someone send the launch assets?' };
const withFiles: Row = { id: 'm2', from: 'Dana Lee', at: new Date('2026-11-16T11:44:00Z'), text: 'Here are the two hero options and the brief.' };

export default function MessageAttachmentsInMessage() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label={before.from}
            avatar={<UserImage userHandle={before.from} decorative />}
            name={before.from}
            meta={<TimeStamp createdAt={before.at} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">{before.text}</Paragraph>
          </Message>
          <Message
            aria-label={withFiles.from}
            avatar={<UserImage userHandle={withFiles.from} decorative />}
            name={withFiles.from}
            meta={<TimeStamp createdAt={withFiles.at} dateFormat="absolute" data="time" />}
            footer={
              <Stack gap="small">
                {/* Small thumbnails: four columns, two of them used. Each opens the Lightbox; closing it gives focus back to that thumbnail. */}
                <Grid columns={4} compact gap="small">
                  {photos.map((photo, i) => (
                    <LightboxThumbnail
                      key={photo.alt}
                      image={photo}
                      onOpen={() => {
                        setIndex(i);
                        setOpen(true);
                      }}
                    />
                  ))}
                </Grid>
                <Cluster gap="small">
                  {/* Each chip opens the file. */}
                  <FileChip name="Launch brief.pdf" kind="PDF" meta="1.2 MB" href="/files/launch-brief.pdf" openInNewTab />
                  <FileChip name="Press list.xlsx" kind="XLSX" meta="48 KB" href="/files/press-list.xlsx" openInNewTab />
                </Cluster>
              </Stack>
            }
          >
            <Paragraph measure="none">{withFiles.text}</Paragraph>
          </Message>
        </Stack>
      </Stack>
      <Lightbox images={photos} index={index} onIndexChange={setIndex} isOpen={open} onClose={() => setOpen(false)} aria-label="Launch images" />
    </Center>
  );
}
