# Step between records

A person goes from one thing to the next of its kind without going back to the list, such as from project to project.

For: a marketing site, an app

## Do

- Use `Pager` for `pager`, with the `index`, the `count`, `getLabel` and `renderPage`. Change the `index` from 'Previous' and 'Next', and from `onIndexChange`.
- Put the Buttons outside the `Pager`. They stay still and keep focus while the content slides between them.
- Show the place in words near the Buttons, such as '3 of 4'. `Pager` reads the new name and place to a screen reader by itself.
- Disable 'Previous' on the first record and 'Next' on the last. Move focus to the other Button when the one that has it turns disabled.
- Let a phone swipe the page too. `Pager` does this, and leaves a table, a slider or a field in the page its own swipe. A box in the page that scrolls up and down needs the class `touch-pan-y` to let the swipe through.
- For `links`, give each record its own address and make both Buttons links with `href`.
- For `links`, name the record each link goes to: 'Next: Field Notes'.
- Keep the order of the list the person came from.

## Don't

- Do not put the Buttons inside the page that slides. A person would see two sets of them pass by.
- Do not make a swipe the only way to step.
- Do not go from the last record to the first. A person would not know they had seen them all.
- Do not slide between addresses. The next page may be slow, and the screen would stand still.
- Do not use `Pager` for the pages of a long list. Use `Pagination`, as the case 'Data table page' says.

## Option: Pages that slide

Use when: The records share one screen and load at once, such as the projects of a small portfolio or the steps of a guide.

Uses: `Button`, `Cluster`, `Heading`, `PageShell`, `Pager`, `Paragraph`, `Stack`, `Surface`

```tsx
'use client';
import { useRef, useState } from 'react';
import Button from 'oneslash-design-system/components/button';
import PageShell from 'oneslash-design-system/components/pageShell';
import Pager from 'oneslash-design-system/components/pager';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Heading from 'oneslash-design-system/components/heading';
import Surface from 'oneslash-design-system/components/surface';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

const projects = [
  { name: 'Atlas', kind: 'Maps for a delivery team', body: 'Drivers see the next three stops and nothing else. The map turns as they do, so left on the screen is left on the road.' },
  { name: 'Front Desk', kind: 'Check-in for a small hotel', body: 'Two people run forty rooms. Late arrivals come to the top by themselves, with the one thing each guest asked for.' },
  { name: 'Field Notes', kind: 'A notebook that works offline', body: 'Notes save to the phone first. When the signal comes back they join the rest of the team, and nobody has to press anything.' },
  { name: 'Night Shift', kind: 'Handover for nurses', body: 'One screen for each bed, in the order of the round. What changed since the last shift is the first line.' },
];

export default function StepBetweenRecordsPager() {
  const [index, setIndex] = useState(0);
  const prev = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const next = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const last = projects.length - 1;

  // A Button at an end turns disabled, so focus goes to the other one first.
  function step(to: number) {
    if (to === 0) next.current?.focus();
    if (to === last) prev.current?.focus();
    setIndex(to);
  }

  return (
    <PageShell>
      <Stack gap="large">
        {/* These stay still and keep focus. Only the project slides. */}
        <Cluster justify="between">
          <Paragraph size="body2" tone="secondary" measure="none">{index + 1} of {projects.length}</Paragraph>
          <Cluster>
            <Button ref={prev} size="medium" type="secondary" state={index === 0 ? 'disabled' : 'enabled'} label="Previous" onClickButton={() => step(index - 1)} />
            <Button ref={next} size="medium" type="secondary" state={index === last ? 'disabled' : 'enabled'} label="Next" onClickButton={() => step(index + 1)} />
          </Cluster>
        </Cluster>
        <Pager
          index={index}
          onIndexChange={setIndex}
          count={projects.length}
          getLabel={(i) => projects[i].name}
          renderPage={(i) => (
            <Surface>
              <Stack gap="small">
                <Heading level={2}>{projects[i].name}</Heading>
                <Paragraph tone="secondary">{projects[i].kind}</Paragraph>
                <Paragraph>{projects[i].body}</Paragraph>
              </Stack>
            </Surface>
          )}
        />
      </Stack>
    </PageShell>
  );
}
```

## Option: Plain links

Use when: Each record has an address of its own that a person can share, or takes time to load.

Uses: `Button`, `Cluster`, `PageShell`, `Paragraph`, `Stack`, `TitleBar`

```tsx
'use client';
import Button from 'oneslash-design-system/components/button';
import PageShell from 'oneslash-design-system/components/pageShell';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TitleBar from 'oneslash-design-system/components/titleBar';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

// Each project is a page with its own address. This is the third of four.
export default function StepBetweenRecordsLinks() {
  return (
    <PageShell>
      <Stack gap="xlarge">
        <Stack gap="small">
          <TitleBar level={1} title="Field Notes" />
          <Paragraph tone="secondary">A notebook that works offline</Paragraph>
          <Paragraph>
            Notes save to the phone first. When the signal comes back they join the rest of the team, and nobody has to press anything.
          </Paragraph>
        </Stack>
        {/* Links, so they can be opened in a new tab. Each says where it goes. */}
        <Cluster justify="between">
          <Button size="medium" type="secondary" state="enabled" label="Previous: Front Desk" href="#front-desk" />
          <Button size="medium" type="secondary" state="enabled" label="Next: Night Shift" href="#night-shift" />
        </Cluster>
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple use a `TabView` in `page` style, or `ScrollView` with `.scrollTargetBehavior(.paging)`. On Android use a `HorizontalPager`. Keep 'Previous' and 'Next' in the toolbar.
