'use client';
import React, { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, Play, VideoOff, X } from 'lucide-react';
import Modal from './modal';
import IconButton from './iconButton';
import Icon from './icon';
import Image from './image';
import Figure from './figure';
import { formatCount } from './formatNumber';
import { focusRing } from './sharedStyles';
import { usePages } from '../internal/pages';

// useLayoutEffect warns during server rendering on React 18
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface LightboxImage {
  kind?: 'image';
  src: string;
  /** Required: it names the thumbnail, titles the viewer when there is no caption, and stands in for an image that fails. */
  alt: string;
  /** Shown under the image, and as the viewer's title. */
  caption?: string;
}

/** A video played with the browser's own controls. It never starts by itself and its captions are on by default. */
export type LightboxVideo = {
  kind: 'video';
  src: string;
  /** Shown before it plays, and as its thumbnail. */
  poster: string;
  /** Required: it names the video and its thumbnail, titles the viewer when there is no caption, and stands in for a video that fails. */
  alt: string;
  /** Shown under the video, and as the viewer's title. */
  caption?: string;
  /** Required: a WebVTT file, shown by default. */
  captions: { src: string; srclang: string; label: string };
};

export type LightboxItem = LightboxImage | LightboxVideo;

interface LightboxProps {
  /** Images and videos, in order. */
  images: LightboxItem[];
  /** The item shown, counted from 0. */
  index: number;
  onIndexChange: (index: number) => void;
  isOpen: boolean;
  onClose: () => void;
  /** Names the dialog. Defaults to 'Image viewer'. The visible title is the item's caption or alt text. */
  'aria-label'?: string;
}

// A 40px swipe steps. Its first 6 to 10 tell it from a press, as a finger moves a few px at a time.
const SWIPE_PX = 30;

// The image or video in its frame, or the words that stand in for it when it fails. Mounted per item (keyed by src), so
// its layout effect attaches the error listener before the browser can report a failure.
const Frame = React.forwardRef<HTMLDivElement, {
  image: LightboxItem;
  current: boolean;
  broken: boolean;
  onBroken: () => void;
}>(function Frame({ image, current, broken, onBroken }, frameRef) {
  const ref = useRef<HTMLDivElement>(null);
  useImperativeHandle(frameRef, () => ref.current!);
  const onBrokenRef = useRef(onBroken);
  onBrokenRef.current = onBroken;

  useIsomorphicLayoutEffect(() => {
    const media = ref.current?.querySelector('img, video');
    if (!media) return;
    const fail = () => onBrokenRef.current();
    media.addEventListener('error', fail);
    if (media instanceof HTMLVideoElement && media.error) fail();
    return () => {
      media.removeEventListener('error', fail);
      if (media instanceof HTMLVideoElement) media.pause();
    };
  }, []);

  // A video stops as the viewer steps to another item, not when it has slid out
  useEffect(() => {
    if (!current) ref.current?.querySelector('video')?.pause();
  }, [current]);

  const video = image.kind === 'video';

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="absolute inset-0 outline-none [&_img]:absolute [&_img]:inset-0 [&_img]:h-full [&_img]:w-full"
    >
      {broken ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-small rounded-control bg-background-panel p-large text-center">
          <Icon icon={video ? VideoOff : ImageOff} size="medium" color="disabled" />
          <p className="text-body1 text-fg-primary">{video ? 'This video could not be loaded.' : 'This image could not be loaded.'}</p>
          <p className="text-body2 text-fg-secondary">{image.alt}</p>
        </div>
      ) : image.kind === 'video' ? (
        <video
          src={image.src}
          poster={image.poster}
          aria-label={image.alt}
          controls
          playsInline
          preload="metadata"
          className="absolute inset-0 m-auto max-h-full max-w-full object-contain"
        >
          <track kind="captions" src={image.captions.src} srcLang={image.captions.srclang} label={image.captions.label} default />
        </video>
      ) : (
        <Image src={image.src} alt={image.alt} fit="contain" />
      )}
    </div>
  );
});

// The item shown, and while it moves the one beside it. It follows a finger, and a swipe on a video is left to its controls.
function Frames({ images, at, broken, onBroken, onSwipe }: {
  images: LightboxItem[];
  at: number;
  broken: Record<string, true>;
  onBroken: (src: string) => void;
  onSwipe: (to: number) => void;
}) {
  const view = useRef<HTMLDivElement>(null);
  const frames = useRef(new Map<number, HTMLElement>());
  const [beside, setBeside] = useState<number | null>(null);
  const [last, setLast] = useState(at);
  if (last !== at) {
    setLast(at);
    setBeside(last < images.length ? last : null);
  }
  usePages({
    index: at,
    count: images.length,
    view: () => view.current,
    page: (i) => frames.current.get(i) ?? null,
    show: setBeside,
    onStep: onSwipe,
    past: SWIPE_PX,
  });
  const drawn = beside === null || beside === at || beside >= images.length ? [at] : [at, beside].sort((a, b) => a - b);
  return (
    <div ref={view} className="relative min-h-0 flex-1 touch-pan-y touch-pinch-zoom">
      {drawn.map((i) => (
        <Frame
          key={`${i} ${images[i].src}`}
          ref={(el) => {
            if (el) frames.current.set(i, el);
            else frames.current.delete(i);
          }}
          image={images[i]}
          current={i === at}
          broken={!!broken[images[i].src]}
          onBroken={() => onBroken(images[i].src)}
        />
      ))}
    </div>
  );
}

/**
 * Images and videos in a full-size Modal: the item fits the viewport, its caption under it, and '2 of 5' after the
 * title. 'Previous image' and 'Next image' ('Previous video' and 'Next video' when that neighbour is a video),
 * ArrowLeft and ArrowRight, and a 40px swipe by touch or pen step one item and stop at
 * the ends. The item follows the finger and the next one comes in beside it, while the title, the caption and the Buttons
 * stay still; the Button at an end is disabled and focus moves to the other one, as Pagination does. Escape, the
 * backdrop and Close close it, and the Modal gives focus back to what opened it. A video item plays with the browser's
 * controls and its captions on; it never starts by itself, the arrows and a swipe on it are left to it, and it pauses
 * when the viewer steps away or closes.
 */
export default function Lightbox({
  images,
  index,
  onIndexChange,
  isOpen,
  onClose,
  'aria-label': ariaLabel = 'Image viewer',
}: LightboxProps) {
  const count = images.length;
  const at = Math.min(Math.max(index, 0), Math.max(count - 1, 0));
  const image = images[at];
  const many = count >= 2;
  const atFirst = at <= 0;
  const atLast = at >= count - 1;

  const viewRef = useRef<HTMLDivElement>(null);
  const prevRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const nextRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const pending = useRef<{ to: number; focus: 'prev' | 'next' } | null>(null);
  const onChange = useRef(onIndexChange);
  onChange.current = onIndexChange;
  const [broken, setBroken] = useState<Record<string, true>>({});

  const go = (to: number, from: 'prev' | 'next') => {
    if (to < 0 || to > count - 1 || to === at) return;
    if (to === 0 || to === count - 1) pending.current = { to, focus: from === 'prev' ? 'next' : 'prev' };
    onChange.current(to);
  };
  const goRef = useRef(go);
  goRef.current = go;

  // Focus must not drop to the page when the Button it was on turns disabled at an end
  useEffect(() => {
    const p = pending.current;
    if (!p || p.to !== at) return;
    pending.current = null;
    const dialog = viewRef.current?.closest('[role="dialog"]');
    const disabled = p.focus === 'prev' ? nextRef.current : prevRef.current;
    const active = document.activeElement;
    if (active && active !== document.body && active !== disabled && dialog?.contains(active)) return;
    (p.focus === 'prev' ? prevRef : nextRef).current?.focus();
  }, [at]);

  // A playing video stops as the viewer starts to close, not when it has faded out
  useEffect(() => {
    if (!isOpen) viewRef.current?.querySelector('video')?.pause();
  }, [isOpen]);

  // ArrowLeft and ArrowRight step while focus is in this viewer, wherever it is in the dialog, except on a video, where
  // they seek
  useEffect(() => {
    if (!isOpen || !many) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.target instanceof HTMLVideoElement) return;
      const dialog = viewRef.current?.closest('[role="dialog"]');
      if (!dialog || !(e.target instanceof Node) || !dialog.contains(e.target)) return;
      e.preventDefault();
      if (e.key === 'ArrowLeft') goRef.current(at - 1, 'prev');
      else goRef.current(at + 1, 'next');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, many, at]);

  if (!image) return null;
  const title = image.caption || image.alt;
  const of = many ? `${formatCount(at + 1)} of ${formatCount(count)}` : undefined;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="fill"
      title={title}
      secondTitle={of}
      aria-label={ariaLabel}
      actions={<IconButton color="iconOnly" size="medium" state="enabled" icon={X} ariaLabel="Close" onClick={onClose} />}
    >
      <div ref={viewRef} className="flex h-full min-h-0 flex-col gap-medium">
        <figure className="flex min-h-0 flex-1 flex-col gap-medium">
          <Frames
            images={images}
            at={at}
            broken={broken}
            onBroken={(src) => setBroken((b) => ({ ...b, [src]: true }))}
            onSwipe={(to) => go(to, to > at ? 'next' : 'prev')}
          />
          {image.caption && <figcaption aria-hidden="true" className="text-body2 text-fg-secondary">{image.caption}</figcaption>}
        </figure>
        {many && (
          <div className="flex shrink-0 items-center justify-between gap-medium">
            <IconButton
              ref={prevRef}
              color="tertiary"
              size="large"
              state={atFirst ? 'disabled' : 'enabled'}
              icon={ChevronLeft}
              ariaLabel={images[at - 1]?.kind === 'video' ? 'Previous video' : 'Previous image'}
              onClick={() => go(at - 1, 'prev')}
            />
            {/* The count is in the title; say it when it changes, as the title is not read again */}
            <span className="sr-only" aria-live="polite" aria-atomic="true">{image.caption ? `${image.caption}. ${image.alt}, ${of}` : `${image.alt}, ${of}`}</span>
            <IconButton
              ref={nextRef}
              color="tertiary"
              size="large"
              state={atLast ? 'disabled' : 'enabled'}
              icon={ChevronRight}
              ariaLabel={images[at + 1]?.kind === 'video' ? 'Next video' : 'Next image'}
              onClick={() => go(at + 1, 'next')}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}

/**
 * A thumbnail that opens the Lightbox: a button named 'Open image: <alt>' around a cropped Figure. A video's thumbnail
 * is its poster with a Play circle, named 'Play video: <alt>'. When the image or poster fails, a tile with 'Image not
 * loaded' takes its place in the same box, and it still opens the viewer.
 */
export function LightboxThumbnail({ image, onOpen }: { image: LightboxItem; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const video = image.kind === 'video';
  const src = image.kind === 'video' ? image.poster : image.src;
  // The src that failed, so a new src starts over and a late result for an old one changes nothing
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const broken = failedSrc === src;

  useIsomorphicLayoutEffect(() => {
    if (broken) return;
    const img = ref.current?.querySelector('img');
    if (!img) return;
    let live = true;
    const fail = () => {
      if (live) setFailedSrc(src);
    };
    let probe: HTMLImageElement | null = null;
    img.addEventListener('error', fail);
    // An image that failed before this listener existed (server-rendered HTML) is complete with no pixels. decode()
    // rejects for it; a loaded image resolves, and one still loading is not complete and waits for the error event.
    if (img.complete) {
      img.decode().catch(() => {
        if (!live || img.naturalWidth !== 0) return;
        // A good image with no natural size (an SVG with only a viewBox) loads again; a broken one fails again.
        // The probe is never put in the page.
        probe = document.createElement('img');
        probe.onerror = fail;
        probe.src = src;
      });
    }
    return () => {
      live = false;
      img.removeEventListener('error', fail);
      if (probe) probe.onerror = null;
    };
  }, [src, broken]);

  return (
    <button
      ref={ref}
      type="button"
      aria-label={video ? `Play video: ${image.alt}` : `Open image: ${image.alt}`}
      onClick={onOpen}
      className={`block w-full ${video ? 'cursor-pointer' : 'cursor-zoom-in'} rounded-container transition-opacity hover:opacity-90 motion-reduce:transition-none ${focusRing}`}
    >
      <Figure crop={4 / 3}>
        {broken ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-small bg-background-panel p-small text-center">
            <Icon icon={ImageOff} size="small" color="disabled" />
            <span className="text-caption text-fg-secondary">Image not loaded</span>
          </div>
        ) : (
          <Image src={src} alt="" />
        )}
        {video && !broken && (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="rounded-full border-2 border-fg-primary bg-background-default p-small">
              <Icon icon={Play} size="medium" />
            </span>
          </span>
        )}
      </Figure>
    </button>
  );
}

export { Lightbox };
