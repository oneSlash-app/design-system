import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import SiteSection from "../components/siteSection";
import SiteHeader from "../components/siteHeader";
import Heading from "../components/heading";
import Paragraph from "../components/paragraph";

const meta: Meta<typeof SiteSection> = {
  title: "Components/SiteSection",
  component: SiteSection,
  parameters: { layout: "fullscreen" },
};

export default meta;

// The story frame pads its content; a section runs edge to edge, so it takes the padding back
const Bleed = ({ children }: { children: React.ReactNode }) => <div style={{ margin: "-1rem" }}>{children}</div>;

const Copy = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    <Heading level={2}>Plans that grow with Acme</Heading>
    <Paragraph tone="secondary">Dana Lee sets up the workspace once. Every team gets the same shared plan.</Paragraph>
  </div>
);

type Story = StoryObj<typeof SiteSection>;

export const Open: Story = {
  render: () => (
    <Bleed>
      <SiteSection id="plans">
        <Copy />
      </SiteSection>
    </Bleed>
  ),
};

export const Panel: Story = {
  render: () => (
    <Bleed>
      <SiteSection frame="panel">
        <Copy />
      </SiteSection>
    </Bleed>
  ),
};

// Two stacked sections share one rail
export const Rails: Story = {
  render: () => (
    <Bleed>
      <SiteSection frame="rails">
        <Copy />
      </SiteSection>
      <SiteSection frame="rails">
        <Copy />
      </SiteSection>
    </Bleed>
  ),
};

export const Inverse: Story = {
  render: () => (
    <Bleed>
      <SiteSection>
        <Copy />
      </SiteSection>
      <SiteSection tone="inverse">
        <Copy />
      </SiteSection>
    </Bleed>
  ),
};

export const GlowSoft: Story = {
  render: () => (
    <Bleed>
      <SiteSection glow="soft">
        <Copy />
      </SiteSection>
    </Bleed>
  ),
};

export const Rings: Story = {
  render: () => (
    <Bleed>
      <SiteSection glow="rings">
        <Copy />
      </SiteSection>
    </Bleed>
  ),
};

// The shot is taken before the section scrolls into view, so the children show as the server drew them: all visible
export const Reveal: Story = {
  render: () => (
    <Bleed>
      <SiteSection reveal>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div data-reveal="">
            <Heading level={2}>Plans that grow with Acme</Heading>
          </div>
          <div data-reveal="">
            <Paragraph tone="secondary">Dana Lee sets up the workspace once.</Paragraph>
          </div>
          <div data-reveal="">
            <Paragraph tone="secondary">Every team gets the same shared plan.</Paragraph>
          </div>
        </div>
      </SiteSection>
    </Bleed>
  ),
};

// A clear bar over a panel: the panel color shows behind the bar and the copy starts below it
export const UnderTheHeader: Story = {
  name: "Under the header",
  render: () => (
    <Bleed>
      <SiteHeader surface="clear" brand={{ href: "/", name: "Acme" }} links={[{ label: "Plans", href: "#plans" }]} />
      <SiteSection frame="panel" underHeader>
        <Copy />
      </SiteSection>
    </Bleed>
  ),
};

const tall = { height: 1600 };

// For tests/interactions.spec.ts only: a tall page with the section far down, eight children to reveal,
// a child taller than seven windows, and a sticky child. Pick the props with `&args=glow:soft;reveal:!true` in the story URL.
export const Scrolling: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  args: { reveal: true, glow: "soft" },
  render: (args) => (
    <Bleed>
      <div style={tall} />
      <SiteSection {...args} id="far">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          <div id="stuck" style={{ position: "sticky", top: 40, alignSelf: "start" }}>
            <Heading level={2}>Sticks</Heading>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} data-reveal="" data-testid={`item-${n}`} id={n === 1 ? "list" : undefined} style={{ height: 80 }}>
                <Paragraph>Step {n}</Paragraph>
              </div>
            ))}
          </div>
        </div>
        <div data-reveal="" data-testid="tall" style={{ height: 6000 }} />
      </SiteSection>
      <div style={tall} />
    </Bleed>
  ),
};

// For tests/interactions.spec.ts only: a reveal section at the top of the page, so its children are in view on load
export const InView: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Bleed>
      <SiteSection reveal id="top">
        {[1, 2, 3].map((n) => (
          <div key={n} data-reveal="" data-testid={`item-${n}`} style={{ height: 80 }}>
            <Paragraph>Step {n}</Paragraph>
          </div>
        ))}
      </SiteSection>
    </Bleed>
  ),
};

// For tests/interactions.spec.ts only: a reveal section with a reveal section inside it, both below the first screen
export const NestedReveal: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Bleed>
      <div style={tall} />
      <SiteSection reveal id="outer">
        <div data-reveal="" data-testid="outer-1" style={{ height: 80 }}>
          <Paragraph>Outer</Paragraph>
        </div>
        <SiteSection reveal id="inner">
          {[1, 2].map((n) => (
            <div key={n} data-reveal="" data-testid={`inner-${n}`} style={{ height: 80 }}>
              <Paragraph>Inner {n}</Paragraph>
            </div>
          ))}
        </SiteSection>
      </SiteSection>
      <div style={tall} />
    </Bleed>
  ),
};

// Space inside a section, so the sections are tall enough to scroll past
const Room = () => <div style={{ height: 160 }} />;

// The middle section turns dark when its top reaches 25% from the window top. The shot is at the top, before it turns.
// Room below lets the tests scroll it past the top
export const ASectionThatTurns: Story = {
  name: "A section that turns",
  render: () => (
    <Bleed>
      <SiteSection id="before">
        <Copy />
        <Room />
      </SiteSection>
      <SiteSection toneTurn id="turns">
        <Copy />
        <Room />
      </SiteSection>
      <SiteSection id="after">
        <Copy />
        <Room />
      </SiteSection>
      {/* Room to scroll the turning section past the top */}
      <div style={tall} />
    </Bleed>
  ),
};

const Block = ({ n, height }: { n: number; height?: number }) => (
  <div data-testid={`block-${n}`} style={{ display: "flex", flexDirection: "column", gap: 8, height, marginBottom: 24 }}>
    <Heading level={3}>Step {n}</Heading>
    <Paragraph tone="secondary">Dana Lee adds the team, and Acme keeps the plan in one place.</Paragraph>
  </div>
);

const fadeHeader = <SiteHeader surface="glass" brand={{ href: "/", name: "Acme" }} links={[{ label: "Plans", href: "#plans" }]} />;

// Blocks blur and fade as they rise under the glass bar. The fade works on each child of the section, so the blocks
// are its children. The shot is at the top, where nothing fades
export const FadeUnderTheHeader: Story = {
  name: "Fade under the header",
  render: () => (
    <Bleed>
      {fadeHeader}
      <SiteSection>
        <Copy />
      </SiteSection>
      <SiteSection fadeUnderHeader>
        {[1, 2, 3, 4, 5].map((n) => (
          <Block key={n} n={n} />
        ))}
      </SiteSection>
    </Bleed>
  ),
};

// For tests/interactions.spec.ts only: a short block and a block 800px tall, with room below to scroll them under the bar
export const FadeScrolling: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Bleed>
      {fadeHeader}
      <SiteSection>
        <Copy />
      </SiteSection>
      <SiteSection fadeUnderHeader>
        <Block n={1} height={120} />
        <Block n={2} height={800} />
      </SiteSection>
      <div style={tall} />
    </Bleed>
  ),
};
