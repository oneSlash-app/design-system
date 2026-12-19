'use client';
import React from 'react';
import NextLink from 'next/link';
import type { icons } from 'lucide-react';
import { Lock } from 'lucide-react';
import Icon from './icon';
import type { IconComponent } from './iconSlot';
import Heading from './heading';
import Paragraph from './paragraph';
import Tag from './tag';
import { CheckList } from '../internal/checkList';
import { pressable } from '../internal/press';

type IconName = keyof typeof icons;

export interface CardProps {
  /** `box` sits on the panel color with padding. `open` has no color and no padding, for a picture card or a ruled grid. Default `box`. */
  look?: 'box' | 'open';
  /** `foot` puts the words at the bottom of the card, so cards in a row line their words up. Default `top`. */
  wordsAt?: 'top' | 'foot';
  /**
   * Where the picture sits: at the top, or at the bottom of the card, so pictures in a row line up. With `wordsAt="foot"` too, the words sit over the picture at the bottom, with the free space above them.
   * `start` is a lead card: from `md` the picture sits beside the words in two equal columns, on a phone above them. The title is h4 size and the body is body1. The icon, the number and the words share the second column, and `wordsAt="foot"` puts the words at the bottom of that column. Without a `picture` it is one column. Default `top`.
   */
  picturePlacement?: 'top' | 'foot' | 'start';
  /** An icon at the top of the card: a Lucide icon name, or an icon component such as `Flag` from `lucide-react`, or an element (`<Flag />`). With a component or an element only that icon is bundled. Give this or `number`. */
  icon?: IconName | IconComponent | React.ReactElement;
  /** A number at the top of the card, shown with two digits: 1 is 01. */
  number?: number;
  /** An image, or a panel of real UI (a demo card). In a link card it grows a little on hover and on focus, unless the reader asks for reduced motion. */
  picture?: React.ReactNode;
  /** Crop the picture to this width over height. Without it the picture keeps its own shape. */
  pictureRatio?: number;
  /** A small mono line above the title. */
  label?: React.ReactNode;
  title: React.ReactNode;
  /** A quiet line under the title, such as the client. */
  meta?: React.ReactNode;
  body?: React.ReactNode;
  /** A static tag, such as a `Tag` that says 'Pro'. It sits beside the label, or beside the title when there is room and no label. Never a clickable tag: it would be a second Tab stop, and the link's cover would take its clicks. */
  tag?: React.ReactNode;
  /** A tag with a lock and these words, such as 'Password'. */
  locked?: string;
  /** The card in the accent color in place of the panel, with the box's corners and padding whatever the `look`. One per grid at most. */
  accent?: boolean;
  /** A list with checks, for a compare card. */
  checks?: React.ReactNode[];
  /** Makes the whole card one link, named by its title. A box card then fills on hover, as `LinkCard` does. An accent card has no hover fill. */
  href?: string;
  /** Opens the link in a new tab and says so to a screen reader. */
  external?: boolean;
  /** The title's element. Pick the one that fits the page's outline. Default 3. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

// A link card's picture grows on hover and on focus anywhere in the card. The grow is behind motion-safe, so reduced motion
// keeps it still whatever order the CSS comes in (a motion-reduce:scale-100 lost to group-hover in the built CSS). The group
// is named, so a group inside the picture or around the grid cannot set it off.
const grow =
  'transition-transform duration-[var(--os-duration-section)] ease-section motion-safe:group-hover/card:scale-[1.04] motion-safe:group-focus-within/card:scale-[1.04] motion-reduce:transition-none';
// The link's cover fills the card, so the whole card takes the click. It sits above the picture's frame, which is positioned
// (and a stacking context while it grows), so a click on a picture at the foot lands on the link too.
// The focus ring is drawn on the cover, around the card.
const cover =
  'after:absolute after:inset-0 after:z-[1] after:rounded-container focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-fg-primary';

// Joins the class names that are set, so no stray spaces reach the markup
const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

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
  const boxed = look === 'box' || accent;
  const fill = accent ? 'bg-background-accent200' : look === 'box' ? 'bg-background-panel' : undefined;
  // A box link card fills on hover, as LinkCard does. An accent card has no hover fill: no accent token is darker than its fill.
  const hoverFill = href && look === 'box' && !accent && 'transition-colors hover:bg-background-accent200 motion-reduce:transition-none';
  // Only a link card's picture grows: motion on a card that does nothing would suggest a link
  const pictureGrow = href ? grow : undefined;
  // At the foot the picture sits on the card's bottom, so pictures in a row line up. With the words at the foot too, the words
  // take the free space above them and the picture follows them, so only one of the two gets mt-auto.
  const foot = picturePlacement === 'foot' && wordsAt !== 'foot' && 'mt-auto';
  // A lead card with a picture has two columns from md. In a row that stretches the card, the picture fills its column and crops.
  const lead = picturePlacement === 'start';
  const beside = lead && !!picture;
  const fillColumn = beside && 'md:h-full';

  const frame = picture ? (
    pictureRatio ? (
      <div
        className={cx(foot, fillColumn, 'relative overflow-hidden rounded-container [&_img]:absolute [&_img]:inset-0 [&_img]:h-full [&_img]:w-full [&_img]:object-cover')}
        style={{ aspectRatio: pictureRatio }}
      >
        <div className={cx('absolute inset-0', pictureGrow)}>{picture}</div>
      </div>
    ) : (
      <div className={cx(foot, fillColumn, 'overflow-hidden rounded-container')}>
        <div className={pictureGrow || beside ? cx(fillColumn, beside && 'md:[&_img]:h-full md:[&_img]:object-cover', pictureGrow) : undefined}>{picture}</div>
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
    <Heading level={headingLevel} size={lead ? 'h4' : 'h6'} className="min-w-0 break-words">
      {titleText}
    </Heading>
  );

  // Beside the picture, the icon, the number and the words are one column
  const content = (
    <>
      {icon && (typeof icon === 'string' ? <Icon name={icon} color="primary" /> : <Icon icon={icon} color="primary" />)}
      {number !== undefined && (
        <span className={`font-mono text-body2 ${quiet}`}>{String(number).padStart(2, '0')}</span>
      )}
      <div className={cx('flex flex-col gap-medium', wordsAt === 'foot' && 'mt-auto')}>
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
          <Paragraph size={lead ? 'body1' : 'body2'} tone={tone} measure="none">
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
    </>
  );

  return (
    <article
      className={cx(
        'group/card relative flex min-w-0 flex-col gap-large',
        fill,
        beside && 'md:grid md:grid-cols-2 md:gap-xxlarge',
        boxed && 'rounded-container p-large md:p-xxlarge',
        hoverFill,
        className,
      )}
      {...(href ? pressable('flat') : {})}
    >
      {(picturePlacement === 'top' || lead) && frame}
      {beside ? <div className="flex min-w-0 flex-col gap-large">{content}</div> : content}
      {picturePlacement === 'foot' && frame}
    </article>
  );
}

export { Card };
