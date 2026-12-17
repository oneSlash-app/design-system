'use client';
import React from 'react';
import Paragraph from './paragraph';
import { Cluster, Grid } from './layout';
import { RiseLines } from '../internal/riseLines';
import { Pill } from '../internal/pill';

export interface HeroProps {
  /** `centered` centers the words and actions. `left` sets them at the start, as `PageHeader`. `split` puts the words and the `media` in two columns from md; on a phone the words come first. Default `centered`. */
  layout?: 'centered' | 'left' | 'split';
  /** Always an h1, so a page has one. An array is the author's lines: each starts on a new line. */
  title: string | string[];
  /** `page` is the size of `PageHeader`. `display` is larger from md, for a short title. Default `page`. */
  titleSize?: 'page' | 'display';
  /** `rise` lifts each line of an array title in once, when it comes into view. It needs an array. Off for a reader who asks for reduced motion. Default `none`. */
  titleMotion?: 'none' | 'rise';
  /** One short news line above the title. A link when it has an `href`. */
  pill?: { label: string; href?: string };
  /** A large logo or app icon, above everything else. It is drawn as given: a decorative picture passes `alt=""`. */
  mark?: React.ReactNode;
  lede?: React.ReactNode;
  /** The buttons or store badges. They wrap on a phone. */
  actions?: React.ReactNode;
  /** A small line under the actions that removes a doubt, such as "No card needed." */
  note?: string;
  /** A picture of the product, or a grid of tiles. */
  media?: React.ReactNode;
  /** `below` puts the media under the words. `beside` puts it in the second column, and only works with `split`. Default `below`, or `beside` for `split`. */
  mediaPlacement?: 'below' | 'beside';
  /** `window` makes the hero at least as tall as the window, less the header, with the words in the middle. It grows with a long title. Put it in a `SiteSection` with `spacing="none"`, so the section adds no space above and below. Default `content`. */
  height?: 'content' | 'window';
  /** A row at the bottom of a `window` hero, such as a fact and a link down the page. Ignored with `content`. */
  foot?: React.ReactNode;
  id?: string;
}

// Full class names so Tailwind sees them
const sizes = { page: 'text-h3 md:text-h2', display: 'text-h3 md:text-h1' };
// The window less the header and less the panel's inset (--os-hero-inset from SiteSection spacing="none"). Under the
// header the section pads its content by the bar's height, which adds the bar back, so the hero ends at the window's foot.
const windowHeight = 'min-h-[calc(100svh-var(--os-header-offset,0px)-var(--os-hero-inset,0px))]';

export default function Hero({
  layout = 'centered',
  title,
  titleSize = 'page',
  titleMotion = 'none',
  pill,
  mark,
  lede,
  actions,
  note,
  media,
  mediaPlacement,
  height = 'content',
  foot,
  id,
}: HeroProps) {
  const centered = layout === 'centered';
  const beside = layout === 'split' && (mediaPlacement ?? 'beside') === 'beside';
  const tall = height === 'window';

  // The words and actions, spaced as PageHeader and the released landing-hero examples
  const words = (
    <div className={`flex flex-col gap-xxlarge ${centered ? 'items-center text-center' : 'items-start'}`}>
      <div className={`flex flex-col gap-large ${centered ? 'items-center' : 'items-start'}`}>
        {mark}
        {pill && <Pill href={pill.href}>{pill.label}</Pill>}
        <h1 className={`${sizes[titleSize]} break-words text-fg-primary`}>
          <RiseLines lines={title} motion={titleMotion} />
        </h1>
        {lede && (
          <Paragraph tone="secondary" measure="lede" className={centered ? 'mx-auto' : ''}>
            {lede}
          </Paragraph>
        )}
      </div>
      {(actions || note) && (
        <div className={`flex flex-col gap-medium ${centered ? 'items-center' : 'items-start'}`}>
          {actions && <Cluster className={centered ? 'justify-center' : ''}>{actions}</Cluster>}
          {note && (
            <Paragraph tone="secondary" size="body2" measure="none">
              {note}
            </Paragraph>
          )}
        </div>
      )}
    </div>
  );

  const content = !media ? (
    words
  ) : beside ? (
    <Grid columns={2} gap="giant">
      {words}
      {media}
    </Grid>
  ) : (
    <div className="flex flex-col gap-xxlarge">
      {words}
      {media}
    </div>
  );

  if (!tall) return <div id={id}>{content}</div>;
  // min-h, never h: a long title grows the hero. The words sit in the middle of the free space, the foot at the bottom.
  return (
    <div id={id} className={`flex flex-col ${windowHeight}`}>
      <div className="flex flex-1 flex-col justify-center py-giant">{content}</div>
      {foot && <div className="pb-large">{foot}</div>}
    </div>
  );
}

export { Hero };
