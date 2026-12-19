'use client';
import React from 'react';
import Surface from './surface';
import Heading from './heading';
import Paragraph from './paragraph';
import { Cluster, Stack } from './layout';
export default function Closing({ layout = 'band', title, lede, actions, note, mark, headingLevel = 2 }) {
    const centered = layout === 'centered';
    // Centered words are larger, as PageHeader sets level 2, with the same type styles. Heading has no size for it.
    const Tag = `h${headingLevel}`;
    const body = (<Stack gap="xlarge" className={centered ? 'items-center text-center' : ''}>
      {mark}
      <Stack gap="medium" className={centered ? 'items-center' : ''}>
        {centered ? <Tag className="text-h4 md:text-h3 break-words text-fg-primary">{title}</Tag> : <Heading level={headingLevel} size="h4">{title}</Heading>}
        {lede && <Paragraph tone="secondary" measure="lede">{lede}</Paragraph>}
      </Stack>
      <Cluster className={centered ? 'justify-center' : ''}>{actions}</Cluster>
      {note && <Paragraph size="caption" tone="secondary">{note}</Paragraph>}
    </Stack>);
    return centered ? body : <Surface padding="xlarge">{body}</Surface>;
}
export { Closing };
