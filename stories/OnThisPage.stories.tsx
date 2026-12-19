import React, { useLayoutEffect } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import OnThisPage from "../components/onThisPage";
import SiteHeader from "../components/siteHeader";
import PageShell from "../components/pageShell";
import Heading from "../components/heading";
import Paragraph from "../components/paragraph";

const meta: Meta<typeof OnThisPage> = {
  title: "Components/OnThisPage",
  component: OnThisPage,
  parameters: { layout: "fullscreen" },
};

export default meta;

const Bleed = ({ children }: { children: React.ReactNode }) => <div style={{ margin: "-1rem" }}>{children}</div>;

const items = [
  { id: "overview", label: "Overview" },
  { id: "set-up", label: "Set up" },
  { id: "invite-people", label: "Invite people", level: 3 as const },
  { id: "billing", label: "Billing" },
  { id: "close-account", label: "Close your account" },
];

// The first sections are tall; the last two are short, so neither can ever scroll up to the top
const heights = ["70vh", "70vh", "70vh", "160px", "120px"];
const Sections = () => (
  <>
    {items.map((item, i) => (
      <section key={item.id} style={{ minHeight: heights[i] }}>
        <Heading level={item.level === 3 ? 3 : 2} size={item.level === 3 ? "h6" : "h5"} id={item.id}>
          {item.label}
        </Heading>
        <Paragraph tone="secondary">Dana Lee set up Acme for the team. Ben Carter and Omar Reyes join next week.</Paragraph>
      </section>
    ))}
  </>
);

type Story = StoryObj<typeof OnThisPage>;

// The marker beside the current heading, on a page in two columns
export const LongPage: Story = {
  render: () => (
    <Bleed>
      <div style={{ display: "flex", gap: "32px", padding: "32px", alignItems: "flex-start" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Sections />
        </div>
        <div style={{ position: "sticky", top: "32px", width: "220px", flexShrink: 0 }}>
          <OnThisPage items={items} />
        </div>
      </div>
    </Bleed>
  ),
};

// For tests/interactions.spec.ts only: PageShell's aside from xl, a long page with a short last section
export const Probe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Bleed>
      <PageShell id="main" aside={<OnThisPage items={items} />}>
        <Sections />
      </PageShell>
    </Bleed>
  ),
};

// For tests/interactions.spec.ts only: PageShell's aside on the left (asideSide="start") from xl
export const AsideStartProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Bleed>
      <PageShell id="main" asideSide="start" aside={<OnThisPage items={items} />}>
        <Sections />
      </PageShell>
    </Bleed>
  ),
};

// For tests/interactions.spec.ts only: a SiteHeader above PageShell's aside and OnThisPage
export const HeaderProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Bleed>
      <SiteHeader brand={{ href: "/", name: "Acme" }} links={[{ label: "Docs", href: "#docs", current: true }, { label: "Pricing", href: "#pricing" }]} />
      <PageShell id="main" tabIndex={-1} aside={<OnThisPage items={items} />}>
        <style>{"h2, h3 { scroll-margin-top: var(--os-header-offset, 0px); }"}</style>
        <Sections />
      </PageShell>
    </Bleed>
  ),
};

// Does what the browser does on a server-rendered page: jump to the #hash before any effect runs, so before
// SiteHeader has set --os-header-offset (a layout effect runs before every passive effect)
// With scrolledOn, the person then scrolls to the end, still before the header publishes
const JumpToHash = ({ scrolledOn = false }: { scrolledOn?: boolean }) => {
  useLayoutEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" });
    if (scrolledOn) window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
  }, [scrolledOn]);
  return null;
};

// For tests/interactions.spec.ts only: HeaderProbe opened with a #hash, with the headings on the page before the header publishes
export const HashProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Bleed>
      <SiteHeader brand={{ href: "/", name: "Acme" }} links={[{ label: "Docs", href: "#docs", current: true }, { label: "Pricing", href: "#pricing" }]} />
      <PageShell id="main" tabIndex={-1} aside={<OnThisPage items={items} />}>
        <style>{"h2, h3 { scroll-margin-top: var(--os-header-offset, 0px); }"}</style>
        <Sections />
      </PageShell>
      <JumpToHash />
    </Bleed>
  ),
};

// For tests/interactions.spec.ts only: HashProbe, but scrolled on past the #hash heading before the header publishes
export const HashScrolledProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Bleed>
      <SiteHeader brand={{ href: "/", name: "Acme" }} links={[{ label: "Docs", href: "#docs", current: true }, { label: "Pricing", href: "#pricing" }]} />
      <PageShell id="main" tabIndex={-1} aside={<OnThisPage items={items} />}>
        <style>{"h2, h3 { scroll-margin-top: var(--os-header-offset, 0px); }"}</style>
        <Sections />
      </PageShell>
      <JumpToHash scrolledOn />
    </Bleed>
  ),
};

// For tests/interactions.spec.ts only: Probe with the address replaced and the heading kept in view. Scroll anchoring
// is off, as in a browser without it, so only OnThisPage can hold the heading when something loads above it
export const KeepProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Bleed>
      <style>{"html, body { overflow-anchor: none; }"}</style>
      <PageShell id="main" aside={<OnThisPage items={items} history="replace" keepInView />}>
        <Sections />
      </PageShell>
    </Bleed>
  ),
};
