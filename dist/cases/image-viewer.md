# Image viewer

A page shows images small, and a person wants to see one larger without leaving the page.

## Do

- Show each image as a `LightboxThumbnail` and keep the open state and the index of the shown image in your page. For `gallery`, put the thumbnails in a `Grid compact`, two across on a phone.
- Render one `Lightbox` for the page with the list of images, the `index`, `onIndexChange`, `isOpen` and `onClose`. Give it an `aria-label` that names the set, such as "Pictures".
- Write alt text that says what the image shows, such as "A laptop on a wooden desk, its screen blue". It names the thumbnail and stands in for an image that fails to load.
- Add a `caption` when the image needs words. The viewer shows it under the image and uses it as its title.
- With two or more images the viewer shows 'Previous image' and 'Next image' and '2 of 3' after the title. ArrowLeft, ArrowRight and a swipe step; the first and the last image stop there.
- With one image the viewer shows no arrows and no count. Pass the one image in a list, so the page keeps one way to open an image.
- Let Escape, the backdrop and 'Close' close the viewer. Focus goes back to the thumbnail that opened it.
- When an image fails to load, the viewer shows 'This image could not be loaded.' with its alt text, and the arrows still work.
- For images that sit in a message, follow the case 'Message attachments'.

## Don't

- Do not open an image from a click on an `Image`. Use `LightboxThumbnail`, a button that a keyboard reaches.
- Do not leave the alt text empty on a thumbnail, or write "image" or a file name.
- Do not build a full-screen layer with a portal of your own. `Lightbox` is a dialog with a focus trap and the focus return.
- Do not handle Escape or the arrow keys with a listener of your own. The viewer does.
- Do not use the viewer for video, or for a page that has one image and nothing to see larger.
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
  { src: board, alt: 'A thread on the left and a note on the right, with the decision marked in green', caption: 'A decision, with the notes that led to it.' },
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

const image = { src: board, alt: 'A thread on the left and a note on the right, with the decision marked in green', caption: 'A decision, with the notes that led to it.' };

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

## Native

On Apple use a `fullScreenCover` with a `TabView` in `page` style, and `accessibilityLabel` on each image. On Android use a full-screen dialog with a `HorizontalPager` and a content description on each image.
