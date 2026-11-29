'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Breadcrumb from '../../components/breadcrumb';
import SectionIntro from '../../components/sectionIntro';
import OnThisPage from '../../components/onThisPage';
import Surface from '../../components/surface';
import TabsContainer from '../../components/tabsContainer';
import Tab from '../../components/tab';
import TabPanel from '../../components/tabPanel';
import CodeBlock from '../../components/codeBlock';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import Tag from '../../components/tag';
import Heading from '../../components/heading';
import List from '../../components/list';
import { Grid, PageSection, Stack } from '../../components/layout';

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
            eyebrow="Components"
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
