'use client';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, X } from 'lucide-react';
import Modal from './modal';
import IconButton from './iconButton';
import Icon from './icon';
import Image from './image';
import Figure from './figure';
import { formatCount } from './formatNumber';
import { focusRing } from './sharedStyles';

// useLayoutEffect warns during server rendering on React 18
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface LightboxImage {
  src: string;
  /** Required: it names the thumbnail, titles the viewer when there is no caption, and stands in for an image that fails. */
  alt: string;
  /** Shown under the image, and as the viewer's title. */
  caption?: string;
}

interface LightboxProps {
  images: LightboxImage[];
  /** The image shown, counted from 0. */
  index: number;
  onIndexChange: (index: number) => void;
  isOpen: boolean;
  onClose: () => void;
  /** Names the dialog. Defaults to 'Image viewer'. The visible title is the image's caption or alt text. */
  'aria-label'?: string;
}

// A horizontal move this long on touch steps to the next or previous image
const SWIPE_PX = 40;

// The image in its frame, or the words that stand in for it when it fails. Mounted per image (keyed by src), so its
// layout effect attaches the error listener before the browser can report a failure.
function Frame({ image, broken, onBroken, onSwipe }: {
  image: LightboxImage;
  broken: boolean;
  onBroken: () => void;
  onSwipe: (direction: 'prev' | 'next') => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const onBrokenRef = useRef(onBroken);
  onBrokenRef.current = onBroken;

  useIsomorphicLayoutEffect(() => {
    const img = ref.current?.querySelector('img');
    if (!img) return;
    const fail = () => onBrokenRef.current();
    img.addEventListener('error', fail);
    return () => img.removeEventListener('error', fail);
  }, []);

  return (
    <div
      ref={ref}
      className="relative min-h-0 flex-1 touch-pan-y touch-pinch-zoom [&_img]:absolute [&_img]:inset-0 [&_img]:h-full [&_img]:w-full"
      onPointerDown={(e) => {
        start.current = e.pointerType === 'touch' ? { x: e.clientX, y: e.clientY } : null;
      }}
      onPointerUp={(e) => {
        const s = start.current;
        start.current = null;
        if (!s) return;
        const dx = e.clientX - s.x;
        if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) <= Math.abs(e.clientY - s.y)) return;
        onSwipe(dx < 0 ? 'next' : 'prev');
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
    >
      {broken ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-small rounded-control bg-background-panel p-large text-center">
          <Icon icon={ImageOff} size="medium" color="disabled" />
          <p className="text-body1 text-fg-primary">This image could not be loaded.</p>
          <p className="text-body2 text-fg-secondary">{image.alt}</p>
        </div>
      ) : (
        <Image src={image.src} alt={image.alt} fit="contain" />
      )}
    </div>
  );
}

/**
 * Images in a full-size Modal: the image fits the viewport, its caption under it, and '2 of 5' after the title.
 * 'Previous image' and 'Next image', ArrowLeft and ArrowRight, and a 40px swipe on touch step one image and stop at
 * the ends; the Button at an end is disabled and focus moves to the other one, as Pagination does. Escape, the
 * backdrop and Close close it, and the Modal gives focus back to what opened it. Images only: no video.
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

  // ArrowLeft and ArrowRight step while focus is in this viewer, wherever it is in the dialog
  useEffect(() => {
    if (!isOpen || !many) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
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
          <Frame
            key={image.src}
            image={image}
            broken={!!broken[image.src]}
            onBroken={() => setBroken((b) => ({ ...b, [image.src]: true }))}
            onSwipe={(direction) => (direction === 'next' ? go(at + 1, 'next') : go(at - 1, 'prev'))}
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
              ariaLabel="Previous image"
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
              ariaLabel="Next image"
              onClick={() => go(at + 1, 'next')}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}

/**
 * A thumbnail that opens the Lightbox: a button named 'Open image: <alt>' around a cropped Figure. When its image
 * fails, a tile with 'Image not loaded' takes its place in the same box, and it still opens the viewer.
 */
export function LightboxThumbnail({ image, onOpen }: { image: LightboxImage; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  // The src that failed, so a new src starts over and a late result for an old one changes nothing
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const broken = failedSrc === image.src;

  useIsomorphicLayoutEffect(() => {
    if (broken) return;
    const img = ref.current?.querySelector('img');
    if (!img) return;
    const src = image.src;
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
  }, [image.src, broken]);

  return (
    <button
      ref={ref}
      type="button"
      aria-label={`Open image: ${image.alt}`}
      onClick={onOpen}
      className={`block w-full cursor-zoom-in rounded-container transition-opacity hover:opacity-90 motion-reduce:transition-none ${focusRing}`}
    >
      <Figure crop={4 / 3}>
        {broken ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-small bg-background-panel p-small text-center">
            <Icon icon={ImageOff} size="small" color="disabled" />
            <span className="text-caption text-fg-secondary">Image not loaded</span>
          </div>
        ) : (
          <Image src={image.src} alt="" />
        )}
      </Figure>
    </button>
  );
}

export { Lightbox };
