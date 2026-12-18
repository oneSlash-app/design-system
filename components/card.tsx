'use client';
import React from 'react';
import NextLink from 'next/link';
import type { icons } from 'lucide-react';
import { Lock } from 'lucide-react';
import Icon from './icon';
import Heading from './heading';
import Paragraph from './paragraph';
import Tag from './tag';
import { CheckList } from '../internal/checkList';

type IconName = keyof typeof icons;

export interface CardProps {
  /** `box` sits on the panel color with padding. `open` has no color and no padding, for a picture card or a ruled grid. Default `box`. */
  look?: 'box' | 'open';
  /** `foot` puts the words at the bottom of the card, so cards in a row line their words up. Default `top`. */
  wordsAt?: 'top' | 'foot';
  /** Where the picture sits: above the words or below them. Default `top`. */
  picturePlacement?: 'top' | 'foot';
  /** An icon at the top of the card. Give this or `number`. */
  icon?: IconName;
  /** A number at the top of the card, shown with two digits: 1 is 01. */
  number?: number;
  /** An image, or a panel of real UI (a demo card). It grows a little on hover and on focus, unless the reader asks for reduced motion. */
  picture?: React.ReactNode;
  /** Crop the picture to this width over height. Without it the picture keeps its own shape. */
  pictureRatio?: number;
  /** A small mono line above the title. */
  label?: React.ReactNode;
  title: React.ReactNode;
  /** A quiet line under the title, such as the client. */
  meta?: React.ReactNode;
  body?: React.ReactNode;
  /** A static tag, such as a `Tag` that says 'Pro'. It sits beside the label, or beside the title when there is no label. Never a clickable tag. */
  tag?: React.ReactNode;
  /** A tag with a lock and these words, such as 'Password'. */
  locked?: string;
  /** The card in the accent color in place of the panel. One per grid at most. */
  accent?: boolean;
  /** A list with checks, for a compare card. */
  checks?: React.ReactNode[];
  /** Makes the whole card one link, named by its title. */
  href?: string;
  /** Opens the link in a new tab and says so to a screen reader. */
  external?: boolean;
  /** The title's element. Pick the one that fits the page's outline. Default 3. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

// The picture grows on hover and on focus anywhere in the card. The grow is behind motion-safe, so reduced motion keeps it
// still whatever order the CSS comes in (a motion-reduce:scale-100 lost to group-hover in the built CSS).
const grow =
  'transition-transform duration-[var(--os-duration-section)] ease-section motion-safe:group-hover:scale-[1.04] motion-safe:group-focus-within:scale-[1.04] motion-reduce:transition-none';
// The link's cover fills the card, so the whole card takes the click. The focus ring is drawn on the cover, around the card.
const cover =
  'after:absolute after:inset-0 after:rounded-container focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-fg-primary';

export default function Card({
  look = 'box',
  wordsAt = 'top',
  picturePlacement = 'top',
  icon,
  number,
  picture,
  pictureRatio,
  label,
  title,
  meta,
  body,
  tag,
  locked,
  accent = false,
  checks,
  href,
  external = false,
  headingLevel = 3,
  className = '',
}: CardProps) {
  // Secondary text is under 4.5:1 on the accent fill in dark mode, so an accent card sets all its words in the primary color
  const tone = accent ? 'primary' : 'secondary';
  const quiet = accent ? 'text-fg-primary' : 'text-fg-secondary';
  const fill = accent ? 'bg-background-accent200' : look === 'box' ? 'bg-background-panel' : '';
  const box = look === 'box' ? 'rounded-container p-large md:p-xxlarge' : '';

  const frame = picture ? (
    pictureRatio ? (
      <div
        className="relative overflow-hidden rounded-container [&_img]:absolute [&_img]:inset-0 [&_img]:h-full [&_img]:w-full [&_img]:object-cover"
        style={{ aspectRatio: pictureRatio }}
      >
        <div className={`absolute inset-0 ${grow}`}>{picture}</div>
      </div>
    ) : (
      <div className="overflow-hidden rounded-container">
        <div className={grow}>{picture}</div>
      </div>
    )
  ) : null;

  const titleText = href ? (
    external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cover}>
        {title}
        <span className="sr-only">, opens in a new tab</span>
      </a>
    ) : (
      <NextLink href={href} className={cover}>
        {title}
      </NextLink>
    )
  ) : (
    title
  );
  const heading = (
    <Heading level={headingLevel} size="h6" className="min-w-0 break-words">
      {titleText}
    </Heading>
  );

  return (
    <article className={`group relative flex min-w-0 flex-col gap-large ${fill} ${box} ${className}`}>
      {picturePlacement === 'top' && frame}
      {icon && <Icon name={icon} color="primary" />}
      {number !== undefined && (
        <span className={`font-mono text-body2 ${quiet}`}>{String(number).padStart(2, '0')}</span>
      )}
      <div className={`flex flex-col gap-medium ${wordsAt === 'foot' ? 'mt-auto' : ''}`}>
        {label ? (
          <div className="flex flex-wrap items-center gap-medium">
            <span className={`font-mono text-caption ${quiet}`}>{label}</span>
            {tag}
          </div>
        ) : null}
        {!label && tag ? (
          <div className="flex flex-wrap items-center gap-medium">
            {heading}
            {tag}
          </div>
        ) : (
          heading
        )}
        {meta && (
          <Paragraph size="caption" tone={tone} measure="none">
            {meta}
          </Paragraph>
        )}
        {body && (
          <Paragraph size="body2" tone={tone} measure="none">
            {body}
          </Paragraph>
        )}
        {locked && (
          <div>
            <Tag variant="contained" size="small" icon={Lock} label={locked} />
          </div>
        )}
        {checks && checks.length > 0 && <CheckList items={checks} />}
      </div>
      {picturePlacement === 'foot' && frame}
    </article>
  );
}

export { Card };
