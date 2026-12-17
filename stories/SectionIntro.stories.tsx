import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import SectionIntro from "../components/sectionIntro";
import SiteSection from "../components/siteSection";
import SiteHeader from "../components/siteHeader";
import Paragraph from "../components/paragraph";

const meta: Meta<typeof SectionIntro> = {
  title: "Components/SectionIntro",
  component: SectionIntro,
  parameters: { layout: "fullscreen" },
};

export default meta;

type Story = StoryObj<typeof SectionIntro>;

// The story frame pads its content; a section runs edge to edge, so it takes the padding back
const Bleed = ({ children }: { children: React.ReactNode }) => <div style={{ margin: "-1rem" }}>{children}</div>;

const text = [
  "We envision tools that work for you, not the other way around. Each Acme product solves one problem well.",
  "No bloat and no dark patterns. Dana Lee started Acme in 2020 to build clean design that respects your time.",
];

const more = text.map((t) => (
  <Paragraph key={t} tone="secondary">
    {t}
  </Paragraph>
));

export const Beside: Story = {
  render: () => (
    <Bleed>
      <SiteSection>
        <SectionIntro layout="beside" nameStyle="pill" name="About us" statement="Acme is a small studio that builds focused apps and agents.">
          {more}
        </SectionIntro>
      </SiteSection>
    </Bleed>
  ),
};

export const CenteredWithAQuietLine: Story = {
  name: "Centered with a quiet line",
  render: () => (
    <Bleed>
      <SiteSection>
        <SectionIntro layout="centered" name="Our approach" statement="Acme builds tools that stay out of the way." quiet="Fewer settings. More done." />
      </SiteSection>
    </Bleed>
  ),
};

export const PillName: Story = {
  name: "Pill name",
  render: () => (
    <Bleed>
      <SiteSection>
        <SectionIntro nameStyle="pill" name="Our approach" statement="Acme builds tools that stay out of the way.">
          {more}
        </SectionIntro>
      </SiteSection>
    </Bleed>
  ),
};

export const RisingStatement: Story = {
  name: "Rising statement",
  render: () => (
    <Bleed>
      <SiteSection>
        <SectionIntro name="Our approach" statement={["Less noise.", "More done."]} titleMotion="rise" />
      </SiteSection>
    </Bleed>
  ),
};

// A tall section under a bar: the name sticks below the bar while the words scroll past. Shot for the look and driven by tests/interactions.spec.ts.
export const BesideInAGlowingSection: Story = {
  name: "Beside in a glowing section",
  render: () => (
    <Bleed>
      <SiteHeader surface="clear" brand={{ href: "/", name: "Acme" }} links={[{ label: "Apps", href: "#apps" }]} />
      <SiteSection frame="panel" glow="soft">
        <SectionIntro layout="beside" nameStyle="pill" name="About us" statement="Acme is a small studio that builds focused apps and agents.">
          {more}
          {more}
          {more}
          {more}
          {more}
        </SectionIntro>
      </SiteSection>
    </Bleed>
  ),
};
