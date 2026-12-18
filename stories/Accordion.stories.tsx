import React, { useLayoutEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Accordion from "../components/accordion";
import SiteHeader from "../components/siteHeader";
import Paragraph from "../components/paragraph";
import SectionIntro from "../components/sectionIntro";
import SiteSection from "../components/siteSection";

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

// With grow, the first answer is tall, so a deep link to an item under it has to wait for it to shrink
const tallFirst = faq.map((item, i) => (i === 0 ? { ...item, content: <div style={{ height: 600 }}>{item.content}</div> } : item));

const Page = ({ scrolledOn, jump, grow }: { scrolledOn?: boolean; jump?: boolean; grow?: boolean }) => (
  <div style={{ margin: "-1rem" }}>
    <SiteHeader brand={{ href: "/", name: "Acme" }} links={[{ label: "Features", href: "#features" }]} />
    <main id="main" tabIndex={-1} style={{ padding: 16 }}>
      <div style={{ height: 1400 }}>Tall page above</div>
      <Accordion id="faq" items={grow ? tallFirst : faq} linkable multiple={false} grow={grow} look={grow ? "boxed" : undefined} />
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

// For tests/interactions.spec.ts only: as DeepLink, with answers that grow, as in the case 'FAQ' boxed
export const DeepLinkGrow: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  parameters: { layout: "fullscreen" },
  decorators: [],
  render: () => <Page grow />,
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

const reviews = [
  { id: "security", title: "Security", preview: "The new route checks the session but not the workspace, so any signed-in person can read it.", text: "Check that the person belongs to the workspace before you return the file." },
  { id: "design", title: "Design", preview: "The empty state has no action. Add a Button that starts the first export.", text: "Add a Button that starts the first export." },
];

// A closed item shows one line of its panel; an open item leaves secondTitle off
function PreviewBox() {
  const [open, setOpen] = useState(["security"]);
  return (
    <Accordion
      id="accordion-second-title"
      open={open}
      onOpenChange={setOpen}
      items={reviews.map((review) => ({
        id: review.id,
        title: review.title,
        secondTitle: open.includes(review.id) ? undefined : review.preview,
        content: <Paragraph>{review.text}</Paragraph>,
      }))}
    />
  );
}

export const SecondTitle: Story = {
  render: () => <PreviewBox />,
};

// Each question in its own box; the plus turns to a cross and the answer grows open. One open at a time.
export const BoxesPlusGrow: Story = {
  name: "Boxes with a plus that grows",
  args: { id: "accordion-boxes", items: faq, look: "boxed", icon: "plus", grow: true, multiple: false, defaultOpen: ["plans"] },
};

// The boxes on the right of a section's name, as on a site's FAQ. The frame is the window's width, past the 560px
// that the other stories get.
export const BoxesBesideIntro: Story = {
  name: "Boxes in SectionIntro beside",
  parameters: { layout: "fullscreen" },
  render: () => (
    <div style={{ margin: "-1rem", width: "100vw" }}>
      <SiteSection>
        <SectionIntro layout="beside" name="Questions" statement="What people ask before they start with Acme.">
          <Accordion id="accordion-beside" items={faq} look="boxed" icon="plus" grow multiple={false} />
        </SectionIntro>
      </SiteSection>
    </div>
  ),
};

// For tests/interactions.spec.ts only: growing answers that open from the address; one answer holds a link
const withLink = faq.map((item) =>
  item.id === "refunds"
    ? { ...item, content: <Paragraph>Write to <a href="mailto:hello@acme.example">hello@acme.example</a> within 14 days of a charge.</Paragraph> }
    : item,
);
export const GrowDeepLink: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  args: { id: "grow", items: withLink, look: "boxed", icon: "plus", grow: true, linkable: true },
};
