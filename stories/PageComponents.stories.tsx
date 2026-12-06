import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import PageShell from "../components/pageShell";
import PageHeader from "../components/pageHeader";
import SectionIntro from "../components/sectionIntro";
import Paragraph from "../components/paragraph";
import Surface from "../components/surface";
import NumberedRow from "../components/numberedRow";
import FactsRow from "../components/factsRow";
import LinkCard from "../components/linkCard";
import Figure from "../components/figure";
import Tag from "../components/tag";
import TextField from "../components/textField";
import Button from "../components/button";
import { Center, Cluster, Grid, PageSection, Split, Stack } from "../components/layout";

const meta: Meta = {
  title: "Pages/Page components",
};

export default meta;
type Story = StoryObj;

const facts = [
  { label: "Role", value: "Principal Product Designer" },
  { label: "Company", value: "Example Co" },
  { label: "Focus", value: "Agents" },
  { label: "Experience", value: "15 years" },
  { label: "Based", value: "Chicago area" },
];

export const Page: Story = {
  render: () => (
    <PageShell>
      <PageSection>
        <PageHeader
          eyebrow="Design Translation · 2011"
          title="Geocentric Clock"
          lede="The arm stays still and the numbers come to it."
          facts={facts}
        />
      </PageSection>
      <PageSection>
        <SectionIntro name="How to read it" statement="The light stays. The numbers move.">
          <Paragraph tone="secondary">
            The clock has a stationary light at the top of the circle and a rotating face with three dots between each hour.
          </Paragraph>
        </SectionIntro>
        <Surface padding="xlarge" minHeight="tall" align="center">
          <Paragraph>A panel holds the thing being shown.</Paragraph>
        </Surface>
      </PageSection>
      <PageSection>
        <SectionIntro name="Design decisions" statement="Four choices behind the clock" />
        <Stack gap="giant">
          <NumberedRow
            index={0}
            title="Move the numbers, not the arm"
            proof="One light stays put. Everything else moves."
            visual={<Paragraph tone="secondary">A visual</Paragraph>}
          >
            <p>A standard wall clock turns two arms clockwise over twelve fixed numbers.</p>
          </NumberedRow>
          <NumberedRow index={1} title="A row with nothing to show">
            <p>It is text alone, across the column.</p>
          </NumberedRow>
        </Stack>
      </PageSection>
      <PageSection>
        <SectionIntro name="Tools" />
        <Surface>
          <Cluster>
            {["Figma", "Prototyping", "Design Systems"].map((label) => (
              <Tag key={label} variant="contained" size="medium" state="enabled" label={label} />
            ))}
          </Cluster>
        </Surface>
        <Grid columns={2}>
          <LinkCard href="/design-translation" title="More Design Translation" caption="Design Translation" />
          <LinkCard href="/design-product" title="More Design Product" caption="Design Product · Locked" />
        </Grid>
      </PageSection>
    </PageShell>
  ),
};

export const FactsAndFigures: Story = {
  render: () => (
    <Stack gap="xxlarge">
      <FactsRow items={facts.slice(0, 3)} />
      <Grid columns={3} compact>
        <Figure caption="Cropped to 4:5" crop={0.8}>
          <img src="data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==" alt="" />
        </Figure>
        <Figure caption="On paper" paper>
          <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAAAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==" alt="" width="100%" height="80" />
        </Figure>
      </Grid>
    </Stack>
  ),
};

export const CenteredColumn: Story = {
  render: () => (
    <Center>
      <SectionIntro name="Sign in" />
      <Paragraph tone="secondary">A narrow column in the middle of the page.</Paragraph>
    </Center>
  ),
};

export const TwoHalves: Story = {
  render: () => (
    <Split aside={<Paragraph>The aside shows from the medium breakpoint up.</Paragraph>}>
      <Center fill>
        <SectionIntro name="Sign in" />
        <Paragraph tone="secondary">The other half holds the page.</Paragraph>
      </Center>
    </Split>
  ),
};

// `justify` moves the row's ends apart or packs it to the right; `align="start"` keeps a tall child from centering the rest.
export const ClusterJustify: Story = {
  render: () => (
    <Stack gap="xxlarge">
      <Cluster justify="between">
        <Paragraph>Between: first child</Paragraph>
        <Tag variant="contained" size="medium" state="enabled" label="Middle" />
        <Paragraph>last child</Paragraph>
      </Cluster>
      <Cluster justify="end">
        <Tag variant="contained" size="medium" state="enabled" label="Cancel" />
        <Tag variant="contained" size="medium" state="enabled" label="Save" />
      </Cluster>
      <Cluster align="start">
        <Paragraph>Start: the row lines up along the top.</Paragraph>
        <Surface>
          <Paragraph tone="secondary">A taller child sits beside it.</Paragraph>
          <Paragraph tone="secondary">Two lines.</Paragraph>
        </Surface>
      </Cluster>
    </Stack>
  ),
};

// `align="end"` lines the row up along the bottom, so a Button sits level with a field that has a label above it.
export const ClusterAlignEnd: Story = {
  render: () => <ClusterAlignEndExample />,
};

function ClusterAlignEndExample() {
  const [email, setEmail] = React.useState("");
  return (
    <Cluster align="end">
      <div style={{ width: 280 }}>
        <TextField id="cluster-align-end-email" label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <Button size="large" type="primary" state="enabled" label="Invite" />
    </Cluster>
  );
}
