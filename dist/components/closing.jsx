'use client';
import React from 'react';
import Surface from './surface';
import Heading from './heading';
import Paragraph from './paragraph';
import { Cluster, Stack } from './layout';
export default function Closing(_a) {
    var _b = _a.layout, layout = _b === void 0 ? 'band' : _b, title = _a.title, lead = _a.lead, actions = _a.actions, note = _a.note, mark = _a.mark, _c = _a.headingLevel, headingLevel = _c === void 0 ? 2 : _c;
    var centered = layout === 'centered';
    var body = (<Stack gap="xlarge" className={centered ? 'items-center text-center' : ''}>
      {mark}
      <Stack gap="medium" className={centered ? 'items-center' : ''}>
        <Heading level={headingLevel} size="h4">{title}</Heading>
        {lead && <Paragraph tone="secondary" measure="lede">{lead}</Paragraph>}
      </Stack>
      <Cluster className={centered ? 'justify-center' : ''}>{actions}</Cluster>
      {note && <Paragraph size="caption" tone="secondary">{note}</Paragraph>}
    </Stack>);
    return centered ? body : <Surface padding="xlarge">{body}</Surface>;
}
