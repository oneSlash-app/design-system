import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import LinkRows from "../components/linkRows";
import SiteSection from "../components/siteSection";

const meta: Meta<typeof LinkRows> = {
  title: "Components/LinkRows",
  component: LinkRows,
  parameters: { layout: "fullscreen" },
};

export default meta;

type Story = StoryObj<typeof LinkRows>;

// The story frame pads its content; a section runs edge to edge, so it takes the padding back
const Bleed = ({ children }: { children: React.ReactNode }) => <div style={{ margin: "-1rem" }}>{children}</div>;

const items = [
  { label: "See our products", href: "#products" },
  { label: "How we build", href: "#approach" },
  { label: "Get in touch", href: "#contact" },
];

export const Numbered: Story = {
  render: () => (
    <Bleed>
      <SiteSection>
        <LinkRows items={items} aria-label="Page sections" />
      </SiteSection>
    </Bleed>
  ),
};

export const WithoutNumbers: Story = {
  name: "Without numbers",
  render: () => (
    <Bleed>
      <SiteSection>
        <LinkRows numbered={false} items={items} aria-label="Page sections" />
      </SiteSection>
    </Bleed>
  ),
};

export const WithAnExternalLink: Story = {
  name: "With an external link",
  render: () => (
    <Bleed>
      <SiteSection>
        <LinkRows
          aria-label="Find Acme"
          items={[
            { label: "Read the docs", href: "#docs" },
            { label: "Dana Lee on GitHub", href: "https://example.com/dana-lee", external: true },
            { label: "Get in touch", href: "#contact" },
          ]}
        />
      </SiteSection>
    </Bleed>
  ),
};
