import React, { useEffect, useRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import type { Meta, StoryObj } from "@storybook/react";
import Lightbox, { LightboxThumbnail, type LightboxImage, type LightboxItem } from "../components/lightbox";

const meta: Meta<typeof Lightbox> = {
  title: "Components/Lightbox",
  component: Lightbox,
};

export default meta;
type Story = StoryObj<typeof Lightbox>;

// The drawings the message-attachments example uses stand in for photos, plus the hillside at dusk.
const hillside =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23dfe9f2'/%3E%3Ccircle cx='120' cy='32' r='14' fill='%23f2c46d'/%3E%3Cpath d='M0 90 50 60l40 22 30-18 40 24v32H0z' fill='%232f6b4f'/%3E%3C/svg%3E";
const desk =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23efe6da'/%3E%3Crect x='30' y='30' width='100' height='60' rx='6' fill='%23333d47'/%3E%3Crect x='38' y='38' width='84' height='44' rx='2' fill='%2389b4d9'/%3E%3Crect x='20' y='92' width='120' height='6' rx='3' fill='%238a6d4b'/%3E%3C/svg%3E";
const dusk =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23e9d3c4'/%3E%3Ccircle cx='40' cy='70' r='14' fill='%23e08a5b'/%3E%3Cpath d='M0 90 50 60l40 22 30-18 40 24v32H0z' fill='%23324a3f'/%3E%3C/svg%3E";

const images: LightboxImage[] = [
  { src: hillside, alt: "A green hillside under a pale sky with the sun on the right", caption: "Hero option A" },
  { src: desk, alt: "A laptop on a wooden desk, its screen blue", caption: "Hero option B" },
  { src: dusk, alt: "The same hillside at dusk, the sun low on the left" },
];

// A grid of thumbnails; each opens the viewer at its image, and closing gives focus back to it.
function GalleryDemo({ images, open: startOpen = false, start = 0 }: { images: LightboxItem[]; open?: boolean; start?: number }) {
  const [open, setOpen] = useState(startOpen);
  const [index, setIndex] = useState(start);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12, width: 480, maxWidth: "100%" }}>
      {images.map((image, i) => (
        <LightboxThumbnail
          key={image.src}
          image={image}
          onOpen={() => {
            setIndex(i);
            setOpen(true);
          }}
        />
      ))}
      <Lightbox images={images} index={index} onIndexChange={setIndex} isOpen={open} onClose={() => setOpen(false)} />
    </div>
  );
}

export const Gallery: Story = {
  render: () => <GalleryDemo images={images} />,
};

// Open on the first render: one image has no arrows and no '1 of 1'.
export const One: Story = {
  render: () => <GalleryDemo images={images.slice(0, 1)} open />,
};

// Open on the first render at an image that fails (a data URL that is not an image, so no network is involved): its message and alt text stand in its place, and the arrows still work.
export const Broken: Story = {
  render: () => (
    <GalleryDemo
      images={[{ src: "data:image/png;base64,bm90IGFuIGltYWdl", alt: "The launch checklist pinned to a board" }, images[0], images[1]]}
      open
    />
  ),
};

const brokenFirst: LightboxImage[] = [{ src: "data:image/png;base64,bm90IGFuIGltYWdl", alt: "The launch checklist pinned to a board" }, images[0], images[1]];

// Closed, with a first thumbnail that fails: its tile is the size of the others and still opens the viewer.
export const BrokenThumbnail: Story = {
  tags: ["shell"],
  render: () => <GalleryDemo images={brokenFirst} />,
};

// A short clip made for this repo (a ball rolling along the hillside, no sound) and its captions, from stories/assets,
// which Storybook serves at /media. The poster is the clip's first frame drawn again as an SVG.
const clip = "/media/hillside-ball.webm";
const clipCaptions = "/media/hillside-ball.vtt";
const clipPoster =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 240'%3E%3Crect width='320' height='240' fill='%23dfe9f2'/%3E%3Ccircle cx='240' cy='64' r='28' fill='%23f2c46d'/%3E%3Cpath d='M0 180 100 120l80 44 60-36 80 48v64H0z' fill='%232f6b4f'/%3E%3Ccircle cx='20' cy='200' r='14' fill='%23e08a5b'/%3E%3C/svg%3E";

const video: LightboxItem = {
  kind: "video",
  src: clip,
  poster: clipPoster,
  alt: "A ball rolls along the foot of a green hillside",
  captions: { src: clipCaptions, srclang: "en", label: "English" },
};

// Two images and a video between them. The video uses the browser's controls, never starts by itself and shows its
// captions; it pauses when the viewer steps away or closes.
export const WithVideo: Story = {
  tags: ["shell"],
  render: () => <GalleryDemo images={[images[0], video, images[1]]} />,
};

// Test-only: closed, with a video whose poster fails (a data URL that is not an image).
export const BrokenPosterProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <GalleryDemo images={[images[0], { ...video, poster: "data:image/png;base64,bm90IGFuIGltYWdl" }, images[1]]} />,
};

// Test-only: open on a video that fails (a data URL that is not a video), with images after it.
export const BrokenVideoProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <GalleryDemo images={[{ ...video, src: "data:video/webm;base64,bm90IGEgdmlkZW8=" }, images[0], images[1]]} open />
  ),
};

// Test-only: open on a lone video, so the viewer has no arrows and Close is the only button.
export const OneVideoProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <GalleryDemo images={[video]} open />,
};

// Test-only: the thumbnail's server markup is put on the page, its image fails (or, with a good image, loads), and
// only then does React hydrate it.
function HydrateProbe({ image = brokenFirst[0], after = "error" }: { image?: LightboxImage; after?: "error" | "load" }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const thumb = <LightboxThumbnail image={image} onOpen={() => {}} />;
    el.innerHTML = renderToString(thumb);
    const img = el.querySelector("img");
    let root: ReturnType<typeof hydrateRoot> | null = null;
    const hydrate = () => {
      root = hydrateRoot(el, thumb);
    };
    img?.addEventListener(after, hydrate, { once: true });
    return () => {
      img?.removeEventListener(after, hydrate);
      const r = root;
      if (r) setTimeout(() => r.unmount());
    };
  }, []);
  return <div ref={ref} style={{ width: 160 }} />;
}

export const ThumbnailHydrateProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <HydrateProbe />,
};

// Test-only: a good thumbnail that has loaded before React hydrates it.
export const ThumbnailHydrateGoodProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <HydrateProbe image={images[0]} after="load" />,
};
