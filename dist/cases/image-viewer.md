# Image viewer

A page shows images small, and a person wants to see one larger without leaving the page.

For: a marketing site, an app

## Do

- Show each image as a `LightboxThumbnail` and keep the open state and the index of the shown image in your page. For `gallery`, put the thumbnails in a `Grid compact`, two across on a phone.
- Render one `Lightbox` for the page with the list of images, the `index`, `onIndexChange`, `isOpen` and `onClose`. Give it an `aria-label` that names the set, such as "Pictures".
- Write alt text that says what the image shows, such as "A laptop on a wooden desk, its screen blue". It names the thumbnail and stands in for an image that fails to load.
- Add a `caption` when the image needs words. The viewer shows it under the image and uses it as its title.
- Pass two or more images to get the arrows: the viewer shows 'Previous image' and 'Next image' ('Previous video' and 'Next video' when that item is a video) and '2 of 3' after the title. ArrowLeft, ArrowRight and a swipe step. The picture follows the finger while the arrows, the title and the caption stay still. The first and the last item stop there.
- Pass a single image in a list too, so the page keeps one way to open an image. The viewer then shows no arrows and no count.
- Let Escape, the backdrop and 'Close' close the viewer. Focus goes back to the thumbnail that opened it.
- Count on the viewer when an image or a video fails to load: it shows 'This image could not be loaded.' or 'This video could not be loaded.' with its alt text, and the arrows still work.
- Follow the case 'Attachments' for images that sit in a message.
- Give every video a captions file. The viewer shows the captions by default.
- Let the arrow keys seek a video while it has focus. The viewer steps with them from its buttons, and pauses a video when it steps away or closes.

## Don't

- Do not open an image from a click on an `Image`. Use `LightboxThumbnail`, a button that a keyboard reaches.
- Do not leave the alt text empty on a thumbnail, or write "image" or a file name.
- Do not build a full-screen layer with a portal of your own. `Lightbox` is a dialog with a focus trap and the focus return.
- Do not handle Escape or the arrow keys with a listener of your own. The viewer does.
- Do not use the viewer for a page that has one image and nothing to see larger.
- Do not start a video by itself or loop it.
- Do not hide the arrows on a phone. A swipe is a second way to step, not the only one.

## Option: Several images opened from thumbnails

Use when: Two or more images that a person may want to step through.

Uses: `Grid`, `Lightbox`, `LightboxThumbnail`, `PageSection`, `PageShell`, `SectionIntro`

```tsx
'use client';
import { useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Lightbox, { LightboxThumbnail } from 'oneslash-design-system/components/lightbox';
import { Grid, PageSection } from 'oneslash-design-system/components/layout';

// Three drawings stand in for the photos. A real page passes its own files.
const hillside =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23dfe9f2'/%3E%3Ccircle cx='120' cy='32' r='14' fill='%23f2c46d'/%3E%3Cpath d='M0 90 50 60l40 22 30-18 40 24v32H0z' fill='%232f6b4f'/%3E%3C/svg%3E";
const desk =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23efe6da'/%3E%3Crect x='30' y='30' width='100' height='60' rx='6' fill='%23333d47'/%3E%3Crect x='38' y='38' width='84' height='44' rx='2' fill='%2389b4d9'/%3E%3Crect x='20' y='92' width='120' height='6' rx='3' fill='%238a6d4b'/%3E%3C/svg%3E";
const board =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1280 720'%3E%3Crect width='1280' height='720' fill='%23eef2f6'/%3E%3Crect x='120' y='120' width='460' height='480' rx='24' fill='%23ffffff'/%3E%3Crect x='680' y='120' width='480' height='220' rx='24' fill='%23dfe7ef'/%3E%3Crect x='680' y='380' width='480' height='220' rx='24' fill='%232f6b4f'/%3E%3Crect x='160' y='170' width='240' height='20' rx='10' fill='%23aab8c6'/%3E%3Crect x='160' y='220' width='360' height='16' rx='8' fill='%23c2cfdb'/%3E%3Crect x='160' y='260' width='320' height='16' rx='8' fill='%23c2cfdb'/%3E%3C/svg%3E";

const images = [
  { src: hillside, alt: 'A green hillside under a pale sky with the sun on the right', caption: 'The hill behind the new office.' },
  { src: desk, alt: 'A laptop on a wooden desk, its screen blue', caption: 'A desk set up for the first day.' },
  { src: board, alt: 'A thread beside a note, with the decision marked in green', caption: 'A decision, with the notes that led to it.' },
];

export default function ImageViewerGallery() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <PageShell>
      <PageSection gap="xlarge">
        <SectionIntro id="image-viewer-gallery-intro" name="Pictures" statement="The office and a decision." />
        {/* Each thumbnail is a button named 'Open image: <alt>'. Closing the viewer gives focus back to the one that opened it. */}
        <Grid compact columns={3}>
          {images.map((image, i) => (
            <LightboxThumbnail
              key={image.alt}
              image={image}
              onOpen={() => {
                setIndex(i);
                setOpen(true);
              }}
            />
          ))}
        </Grid>
      </PageSection>
      <Lightbox images={images} index={index} onIndexChange={setIndex} isOpen={open} onClose={() => setOpen(false)} aria-label="Pictures" />
    </PageShell>
  );
}
```

## Option: One image opened larger

Use when: One image whose detail is too small to read in the page.

Uses: `Grid`, `Lightbox`, `LightboxThumbnail`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`

```tsx
'use client';
import { useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Lightbox, { LightboxThumbnail } from 'oneslash-design-system/components/lightbox';
import { Grid, PageSection } from 'oneslash-design-system/components/layout';

// One drawing stands in for the photo. A real page passes its own file.
const board =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1280 720'%3E%3Crect width='1280' height='720' fill='%23eef2f6'/%3E%3Crect x='120' y='120' width='460' height='480' rx='24' fill='%23ffffff'/%3E%3Crect x='680' y='120' width='480' height='220' rx='24' fill='%23dfe7ef'/%3E%3Crect x='680' y='380' width='480' height='220' rx='24' fill='%232f6b4f'/%3E%3Crect x='160' y='170' width='240' height='20' rx='10' fill='%23aab8c6'/%3E%3Crect x='160' y='220' width='360' height='16' rx='8' fill='%23c2cfdb'/%3E%3Crect x='160' y='260' width='320' height='16' rx='8' fill='%23c2cfdb'/%3E%3C/svg%3E";

const image = { src: board, alt: 'A thread beside a note, with the decision marked in green', caption: 'A decision, with the notes that led to it.' };

export default function ImageViewerSingle() {
  const [open, setOpen] = useState(false);
  return (
    <PageShell>
      <PageSection gap="xlarge">
        <SectionIntro id="image-viewer-single-intro" name="A decision" statement="The thread and the note, side by side.">
          <Paragraph tone="secondary">Open the picture to read it at full size.</Paragraph>
        </SectionIntro>
        {/* One image: the viewer shows no arrows and no count. */}
        <Grid columns={2}>
          <LightboxThumbnail image={image} onOpen={() => setOpen(true)} />
        </Grid>
      </PageSection>
      <Lightbox images={[image]} index={0} onIndexChange={() => {}} isOpen={open} onClose={() => setOpen(false)} aria-label="Decision picture" />
    </PageShell>
  );
}
```

## Option: Images and a video

Use when: A gallery that holds a short video, such as a clip from a walk or a screen recording.

Uses: `Grid`, `Lightbox`, `LightboxThumbnail`, `PageSection`, `PageShell`, `SectionIntro`

```tsx
'use client';
import { useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Lightbox, { LightboxThumbnail, type LightboxItem } from 'oneslash-design-system/components/lightbox';
import { Grid, PageSection } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple use a `fullScreenCover` with a `TabView` in `page` style, and `accessibilityLabel` on each image. On Android use a full-screen dialog with a `HorizontalPager` and a content description on each image. A video page uses the system player (`VideoPlayer`, or Media3 on Android) with its captions on, and does not start by itself.
