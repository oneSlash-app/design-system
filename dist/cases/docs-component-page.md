# Docs component page

A person opens the page of one part of a design system or a code library to see what it looks like, how to write it and what it takes.

For: a marketing site

## Do

- Use `PageHeader` with `level={1}`: the part's name is the one level 1 heading, with a `lede` of one sentence that says what it is for.
- Put a `Breadcrumb` above the title, as the case 'Breadcrumb' says. It names the part's group, so leave out the `eyebrow`.
- Show the part live first, in a `Surface` with `align="center"`, so a person sees it before reading about it.
- Put the code of that same example in a `CodeBlock` with a `label` such as 'Tag example', so the Copy Button and the scroll region have a name.
- Switch between the example and its code with `TabsContainer`, `Tab` and `TabPanel`: give each `Tab` an `id` and `controls`, and keep both panels in the page.
- Show the props in a `TableContainer` with an `aria-label` such as 'Tag props' and a `minWidth`, with the columns Prop, Type, Default and Description. A wide table then scrolls inside its own region.
- Write 'None, required' in Default for a prop that has no default, so an empty cell never means two things.
- Show Do and Don't as two lists side by side in a `Grid columns={2}`, each under a level 3 `Heading`. Start each Don't with "Do not".
- Put `OnThisPage` in the `aside` of `PageShell`, as the case 'On this page' says, with an `id` on each `SectionIntro`.

## Don't

- Do not draw the example from a picture. A person must be able to click and tab it.
- Do not mount only the selected view. Keep both panels in the page with `TabPanel`, so the code is in the server HTML before scripts run.
- Do not let a wide props table scroll the page. Name the table so it scrolls inside its region.
- Do not leave a Default cell empty or write a dash.
- Do not copy the look or the wording of another documentation site. Use the parts and the words of this one.

## Example: A page that documents one part

Uses: `Breadcrumb`, `CodeBlock`, `Grid`, `Heading`, `List`, `OnThisPage`, `PageHeader`, `PageSection`, `PageShell`, `SectionIntro`, `Stack`, `Surface`, `Tab`, `TabPanel`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `TabsContainer`, `Tag`

```tsx
'use client';
import { useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Breadcrumb from 'oneslash-design-system/components/breadcrumb';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import OnThisPage from 'oneslash-design-system/components/onThisPage';
import Surface from 'oneslash-design-system/components/surface';
import TabsContainer from 'oneslash-design-system/components/tabsContainer';
import Tab from 'oneslash-design-system/components/tab';
import TabPanel from 'oneslash-design-system/components/tabPanel';
import CodeBlock from 'oneslash-design-system/components/codeBlock';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import Tag from 'oneslash-design-system/components/tag';
import Heading from 'oneslash-design-system/components/heading';
import List from 'oneslash-design-system/components/list';
import { Grid, PageSection, Stack } from 'oneslash-design-system/components/layout';

// One part, documented. A real site builds the props and the code from the part's own source.
const sections = [
  { id: 'docs-component-page-example', label: 'Example' },
  { id: 'docs-component-page-props', label: 'Props' },
  { id: 'docs-component-page-use', label: 'When to use it' },
];

const code = `<Tag
  variant="contained"
  size="medium"
  color="success"
  label="Paid"
/>`;

// The page's place, from the top level down. The last level is this page, so it is not a link.
const trail = [
  { label: 'Docs', href: '/docs' },
  { label: 'Components', href: '/docs/components' },
  { label: 'Tag' },
];

// Prop, Type, Default, Description
const props = [
  { name: 'variant', type: "'contained' | 'textOnly' | 'dot'", initial: 'None, required', text: 'How it is drawn: a filled pill, text only, or a dot before the text.' },
  { name: 'size', type: "'medium' | 'small' | 'tiny'", initial: 'None, required', text: 'How large it is set.' },
  { name: 'state', type: "'enabled' | 'selected'", initial: "'enabled'", text: 'Selected draws the tag as chosen, such as an active filter.' },
  { name: 'label', type: 'ReactNode', initial: 'None, required', text: 'The words in the tag.' },
];

export default function DocsComponentPageReference() {
  const [view, setView] = useState<'example' | 'code'>('example');
  return (
    <PageShell aside={<OnThisPage items={sections} />}>
      <Stack gap="giant">
        <Stack gap="large">
          <Breadcrumb items={trail} />
          <PageHeader
            level={1}
            title="Tag"
            lede="A short label that says what state something is in, such as Paid or Draft."
          />
        </Stack>
        <PageSection gap="xlarge">
          <SectionIntro id="docs-component-page-example" name="Example" />
          <Stack gap="large">
            {/* The tabs only switch what is shown. Both panels are in the server HTML. */}
            <TabsContainer aria-label="Example views">
              <Tab id="docs-component-page-tab-example" controls="docs-component-page-panel-example" size="small" label="Example" isSelected={view === 'example'} onClickTab={() => setView('example')} />
              <Tab id="docs-component-page-tab-code" controls="docs-component-page-panel-code" size="small" label="Code" isSelected={view === 'code'} onClickTab={() => setView('code')} />
            </TabsContainer>
            <TabPanel id="docs-component-page-panel-example" labelledBy="docs-component-page-tab-example" selected={view === 'example'}>
              <Surface align="center" minHeight="short">
                <Tag variant="contained" size="medium" color="success" label="Paid" />
              </Surface>
            </TabPanel>
            <TabPanel id="docs-component-page-panel-code" labelledBy="docs-component-page-tab-code" selected={view === 'code'}>
              <CodeBlock id="docs-component-page-code" label="Tag example" language="TypeScript" code={code} />
            </TabPanel>
          </Stack>
        </PageSection>
        <PageSection gap="xlarge">
          <SectionIntro id="docs-component-page-props" name="Props" />
          {/* The name says which part's props these are. A wide table scrolls inside this region, not the page. */}
          <TableContainer aria-label="Tag props" minWidth="720px">
            <TableHeader>
              <TableRow>
                <TableHeaderCell width="120px">Prop</TableHeaderCell>
                <TableHeaderCell width="260px">Type</TableHeaderCell>
                <TableHeaderCell width="140px">Default</TableHeaderCell>
                <TableHeaderCell>Description</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {props.map((p) => (
              <TableRow key={p.name}>
                <TableCell width="120px">{p.name}</TableCell>
                <TableCell width="260px">{p.type}</TableCell>
                <TableCell width="140px">{p.initial}</TableCell>
                <TableCell>{p.text}</TableCell>
              </TableRow>
            ))}
          </TableContainer>
        </PageSection>
        <PageSection gap="xlarge">
          <SectionIntro id="docs-component-page-use" name="When to use it" />
          <Grid columns={2} gap="xxlarge">
            <Stack gap="medium">
              <Heading level={3} size="h6">Do</Heading>
              <List marker="dot" items={['Say the state in the words, and use the color to back it up.', 'Keep a tag to one or two words.']} />
            </Stack>
            <Stack gap="medium">
              <Heading level={3} size="h6">Don't</Heading>
              <List marker="dot" items={['Do not use a tag as a button. Use a Button.', 'Do not rely on the color alone to say the state.']} />
            </Stack>
          </Grid>
        </PageSection>
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple use a `List` with a `NavigationLink` to a detail view of the part, its preview on top. On Android use a detail screen under a top app bar, with the code in a text block that scrolls.
