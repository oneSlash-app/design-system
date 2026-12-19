'use client';
import React from 'react';
import NextLink from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Icon from './icon';
import Figure from './figure';
import Image from './image';
import { pressable } from '../internal/press';
import { focusRing } from './sharedStyles';

interface LinkCardProps {
  href: string;
  title: string;
  /** A small line under the title, in the mono face. */
  caption?: string;
  /** A body2 line under the title that says what is there. */
  description?: string;
  /** An image on top of the card, cropped to 16:9. Its alt text joins the link's name: use "" when the title says it all. */
  image?: { src: string; alt: string };
  /** Opens the link in a new tab (`target="_blank"`, `rel="noopener noreferrer"`) and says so to a screen reader. */
  external?: boolean;
  className?: string;
}

// A link set as a card: the title, a caption, and an arrow that moves off the corner.
export default function LinkCard({ href, title, caption, description, image, external = false, className = '' }: LinkCardProps) {
  const text = (
    <span className="flex flex-col gap-small">
      <span className="text-subtitle1 text-fg-primary">
        {title}
        {external && <span className="sr-only">, opens in a new tab</span>}
      </span>
      {description && <span className="text-body2 text-fg-secondary">{description}</span>}
      {caption && <span className="font-mono text-caption text-fg-secondary">{caption}</span>}
    </span>
  );
  const arrow = (
    <Icon
      icon={ArrowUpRight}
      size="small"
      color="secondary"
      className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
    />
  );
  const look = `rounded-container bg-background-panel p-large transition-colors hover:bg-background-accent200 motion-reduce:transition-none ${focusRing} ${className}`;
  const content = image ? (
    <>
      <Figure crop={16 / 9} radius="control">
        <Image src={image.src} alt={image.alt} />
      </Figure>
      <span className="flex items-center justify-between gap-xxlarge">
        {text}
        {arrow}
      </span>
    </>
  ) : (
    <>
      {text}
      {arrow}
    </>
  );
  const classes = image ? `group flex flex-col gap-medium ${look}` : `group flex items-center justify-between gap-xxlarge ${look}`;

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...pressable('flat')}>
        {content}
      </a>
    );
  }
  return (
    <NextLink href={href} className={classes} {...pressable('flat')}>
      {content}
    </NextLink>
  );
}
