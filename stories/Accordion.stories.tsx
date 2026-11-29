import React, { useLayoutEffect } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Accordion from "../components/accordion";
import SiteHeader from "../components/siteHeader";
import Paragraph from "../components/paragraph";

const meta: Meta<typeof Accordion> = {
  title: "Components/Accordion",
  component: Accordion,
  argTypes: {
    multiple: { control: "boolean" },
    headingLevel: { control: "select", options: [2, 3, 4] },
    linkable: { control: "boolean" },
  },
  decorators: [(Story) => <div style={{ width: 560, maxWidth: "100%" }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof Accordion>;

const faq = [
  {
    id: "plans",
    title: "What is the difference between the plans?",
    content: <Paragraph>Free is for trying Acme with a small team. Pro and Business add members, storage and AI agent responses.</Paragraph>,
  },
  {
    id: "refunds",
    title: "Can I get a refund?",
    content: <Paragraph>Write to hello@acme.example within 14 days of a charge and we will return it.</Paragraph>,
  },
  {
    id: "members",
    title: "How do I add a member?",
    content: <Paragraph>Open Settings, then Members, and send an invite by email. They join when they accept.</Paragraph>,
  },
  {
    id: "export",
    title: "Can I export my data?",
    content: <Paragraph>Yes. Settings has an Export button that sends a file to your email.</Paragraph>,
  },
];

export const Faq: Story = {
  args: { id: "accordion-faq", items: faq, defaultOpen: ["plans"] },
};

export const OneOpen: Story = {
  args: { id: "accordion-one-open", items: faq, multiple: false, defaultOpen: ["refunds"] },
};

export const Single: Story = {
  args: { id: "accordion-single", items: faq.slice(0, 1) },
};

// Does what the browser does on a server-rendered page: jump to the #hash before any effect runs, so before the
// SiteHeader has set --os-header-offset. With scrolledOn the person then scrolls on, far from the heading.
const JumpToHash = ({ scrolledOn = false }: { scrolledOn?: boolean }) => {
  useLayoutEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" });
    if (scrolledOn) window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
  }, [scrolledOn]);
  return null;
};

const Page = ({ scrolledOn, jump }: { scrolledOn?: boolean; jump?: boolean }) => (
  <div style={{ margin: "-1rem" }}>
    <SiteHeader brand={{ href: "/", name: "Acme" }} links={[{ label: "Features", href: "#features" }]} />
    <main id="main" tabIndex={-1} style={{ padding: 16 }}>
      <div style={{ height: 1400 }}>Tall page above</div>
      <Accordion id="faq" items={faq} linkable multiple={false} />
      <div style={{ height: 1400 }}>Tall page below</div>
    </main>
    {jump && <JumpToHash scrolledOn={scrolledOn} />}
  </div>
);

// For tests/interactions.spec.ts only: under a sticky SiteHeader with a tall page above and below, so `#faq-refunds` has to scroll
export const DeepLink: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  parameters: { layout: "fullscreen" },
  decorators: [],
  render: () => <Page />,
};

// For tests/interactions.spec.ts only: the browser's own jump to the #hash happens first, as on a server-rendered page
export const DeepLinkJumped: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  parameters: { layout: "fullscreen" },
  decorators: [],
  render: () => <Page jump />,
};

// For tests/interactions.spec.ts only: jumped, then scrolled to the end of the page (a restored scroll position)
export const DeepLinkScrolledOn: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  parameters: { layout: "fullscreen" },
  decorators: [],
  render: () => <Page jump scrolledOn />,
};
