'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Lightbox, { LightboxThumbnail, type LightboxItem } from '../../components/lightbox';
import { Grid, PageSection } from '../../components/layout';

// Two drawings stand in for the photos, and a short clip with its captions for the screen recording.
// A real page passes its own files.
const hillside =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23dfe9f2'/%3E%3Ccircle cx='120' cy='32' r='14' fill='%23f2c46d'/%3E%3Cpath d='M0 90 50 60l40 22 30-18 40 24v32H0z' fill='%232f6b4f'/%3E%3C/svg%3E";
const desk =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23efe6da'/%3E%3Crect x='30' y='30' width='100' height='60' rx='6' fill='%23333d47'/%3E%3Crect x='38' y='38' width='84' height='44' rx='2' fill='%2389b4d9'/%3E%3Crect x='20' y='92' width='120' height='6' rx='3' fill='%238a6d4b'/%3E%3C/svg%3E";
// The poster is the clip's first frame. It shows before the video plays, and as its thumbnail.
const clipPoster =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 240'%3E%3Crect width='320' height='240' fill='%23dfe9f2'/%3E%3Ccircle cx='240' cy='64' r='28' fill='%23f2c46d'/%3E%3Cpath d='M0 180 100 120l80 44 60-36 80 48v64H0z' fill='%232f6b4f'/%3E%3Ccircle cx='20' cy='200' r='14' fill='%23e08a5b'/%3E%3C/svg%3E";

const items: LightboxItem[] = [
  { src: hillside, alt: 'A green hillside under a pale sky with the sun on the right', caption: 'The hill behind the new office.' },
  {
    kind: 'video',
    src: '/media/hillside-ball.webm',
    poster: clipPoster,
    alt: 'A ball rolls along the foot of a green hillside',
    caption: 'A short clip from the first walk.',
    // Every video has a captions file. The viewer shows the captions by default.
    captions: { src: '/media/hillside-ball.vtt', srclang: 'en', label: 'English' },
  },
  { src: desk, alt: 'A laptop on a wooden desk, its screen blue', caption: 'A desk set up for the first day.' },
];

export default function ImageViewerWithVideo() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <PageShell>
      <PageSection gap="xlarge">
        <SectionIntro id="image-viewer-with-video-intro" name="Pictures" statement="The office, and a walk on the hill." />
        {/* An image's thumbnail is named 'Open image: <alt>', the video's 'Play video: <alt>'. The video never starts by itself. */}
        <Grid compact columns={3}>
          {items.map((item, i) => (
            <LightboxThumbnail
              key={item.alt}
              image={item}
              onOpen={() => {
                setIndex(i);
                setOpen(true);
              }}
            />
          ))}
        </Grid>
      </PageSection>
      <Lightbox images={items} index={index} onIndexChange={setIndex} isOpen={open} onClose={() => setOpen(false)} aria-label="Pictures" />
    </PageShell>
  );
}
