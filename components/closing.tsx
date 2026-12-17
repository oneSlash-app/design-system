'use client';
import React from 'react';
import Surface from './surface';
import Heading from './heading';
import Paragraph from './paragraph';
import { Cluster, Stack } from './layout';

export interface ClosingProps {
  /** `band` is a Surface with the words and actions at the start. `centered` draws no Surface: everything is centered, for use inside a SiteSection. Default `band`. */
  layout?: 'band' | 'centered';
  title: string;
  lede?: string;
  /** The buttons or links, the same as in the header and the hero. */
  actions: React.ReactNode;
  /** A small line under the actions, such as "No card needed." */
  note?: string;
  /** A logo or picture, drawn first, above the title. It is drawn as given: Closing adds no alt text and no `aria-hidden`. A decorative picture passes `alt=""`. */
  mark?: React.ReactNode;
  /** The heading element. Default 2. The size does not change with the level. */
  headingLevel?: 2 | 3;
}

export default function Closing({ layout = 'band', title, lede, actions, note, mark, headingLevel = 2 }: ClosingProps) {
  const centered = layout === 'centered';
  // Centered words are larger, as PageHeader sets level 2, with the same type styles. Heading has no size for it.
  const Tag = `h${headingLevel}` as 'h2' | 'h3';
  const body = (
    <Stack gap="xlarge" className={centered ? 'items-center text-center' : ''}>
      {mark}
      <Stack gap="medium" className={centered ? 'items-center' : ''}>
        {centered ? <Tag className="text-h4 md:text-h3 break-words text-fg-primary">{title}</Tag> : <Heading level={headingLevel} size="h4">{title}</Heading>}
        {lede && <Paragraph tone="secondary" measure="lede">{lede}</Paragraph>}
      </Stack>
      <Cluster className={centered ? 'justify-center' : ''}>{actions}</Cluster>
      {note && <Paragraph size="caption" tone="secondary">{note}</Paragraph>}
    </Stack>
  );
  return centered ? body : <Surface padding="xlarge">{body}</Surface>;
}

export { Closing };
