import React, { useEffect, useLayoutEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import SiteHeader from "../components/siteHeader";
import Button from "../components/button";
import Paragraph from "../components/paragraph";
import TabsContainer from "../components/tabsContainer";
import SiteSection from "../components/siteSection";
import Heading from "../components/heading";
import Tab from "../components/tab";

const meta: Meta<typeof SiteHeader> = {
  title: "Components/SiteHeader",
  component: SiteHeader,
  parameters: { layout: "fullscreen" },
};

export default meta;

// The story frame pads its content; a site header is the top of a page, so it takes the padding back
const Bleed = ({ children }: { children: React.ReactNode }) => <div style={{ margin: "-1rem" }}>{children}</div>;

// A square mark for Acme, inline so the story needs no network
const logo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='28' viewBox='0 0 96 28'%3E%3Crect width='28' height='28' rx='7' fill='%23336' /%3E%3Ctext x='36' y='21' font-family='sans-serif' font-size='18' font-weight='700' fill='%23336'%3EAcme%3C/text%3E%3C/svg%3E";

const brand = { href: "/", name: "Acme", src: logo, width: 96, height: 28 };

const links = [
  { label: "Features", href: "#features", current: true },
  { label: "Pricing", href: "#pricing" },
  { label: "Documentation", href: "#documentation" },
  { label: "Changelog", href: "#changelog" },
  { label: "Company", href: "#company" },
];

// Log In is secondary: in the menu below md. Sign Up is the main action: in the bar at every width.
const actions = <Button size="medium" type="tertiary" state="enabled" label="Log In" href="#log-in" />;
const phoneAction = <Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />;

const longLinks = [
  { label: "Product Features", href: "#features", current: true },
  { label: "Pricing and Plans", href: "#pricing" },
  { label: "Documentation", href: "#documentation" },
  { label: "Release Changelog", href: "#changelog" },
  { label: "About the Company", href: "#company" },
];

const Page = () => (
  <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}>
    <Paragraph tone="secondary">Ship the launch plan this week. Ben Carter has the new screens.</Paragraph>
  </div>
);

type Story = StoryObj<typeof SiteHeader>;

// Also shot at 375px by tests/stories.spec.ts (the "shell" tag): the brand, Menu and one action in the bar
export const Links: Story = {
  tags: ["shell"],
  render: () => (
    <Bleed>
      <SiteHeader brand={brand} links={links} actions={actions} phoneAction={phoneAction} />
      <Page />
    </Bleed>
  ),
};

// Opens the menu once the page is up, so the story shows it
const OpenMenu = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    document.querySelector<HTMLButtonElement>('button[aria-label="Menu"]')?.click();
  }, []);
  return <>{children}</>;
};

// Shot at 375px only (the "phone" tag): the menu open, with the links and the other action
export const Phone: Story = {
  tags: ["phone"],
  render: () => (
    <Bleed>
      <OpenMenu>
        <SiteHeader brand={brand} links={links} actions={actions} phoneAction={phoneAction} />
        <Page />
      </OpenMenu>
    </Bleed>
  ),
};

// Shot at 768px only (the "tablet" tag): the full bar from md, with long labels
export const LongLabels: Story = {
  tags: ["tablet"],
  render: () => (
    <Bleed>
      <SiteHeader brand={brand} links={longLinks} actions={actions} phoneAction={phoneAction} />
      <Page />
    </Bleed>
  ),
};

const sectionLinks = {
  title: "Components",
  links: [
    { label: "Button", href: "#button" },
    { label: "Tag", href: "#tag", current: true },
    { label: "Tooltip", href: "#tooltip" },
  ],
};

// Also shot at 375px (the "shell" tag): the section's pages are only in the menu, so the bar is the same as in Links
export const SectionLinks: Story = {
  tags: ["shell"],
  render: () => (
    <Bleed>
      <SiteHeader brand={brand} links={links.slice(0, 3)} actions={actions} phoneAction={phoneAction} sectionLinks={sectionLinks} />
      <Page />
    </Bleed>
  ),
};

// Shot at 375px only (the "phone" tag): the menu open, the main links, then the section's pages, titled
export const SectionLinksOpen: Story = {
  tags: ["phone", "!autodocs"],
  render: SectionLinks.render,
  play: async ({ canvasElement }) => {
    canvasElement.querySelector<HTMLButtonElement>('button[aria-label="Menu"]')?.click();
  },
};

// For tests/interactions.spec.ts only: a docs bar with section tabs as `nav`, no links and no actions, and the section's pages
export const SectionsOnlyProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: function Render() {
    const [tab, setTab] = useState("components");
    return (
      <Bleed>
        <SiteHeader
          brand={brand}
          links={[]}
          sectionLinks={sectionLinks}
          nav={
            <TabsContainer fill>
              <Tab label="Guides" isSelected={tab === "guides"} onClickTab={() => setTab("guides")} />
              <Tab label="Components" isSelected={tab === "components"} onClickTab={() => setTab("components")} />
            </TabsContainer>
          }
        />
        <Page />
      </Bleed>
    );
  },
};

// For tests/interactions.spec.ts only: no links, one action and a section with no pages, so the menu is as without `sectionLinks`
export const EmptySectionProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Bleed>
      <SiteHeader brand={brand} links={[]} actions={actions} phoneAction={phoneAction} sectionLinks={{ title: "Components", links: [] }} />
      <Page />
    </Bleed>
  ),
};

// For tests/interactions.spec.ts only: five links with long labels and two actions, checked at 375px and 768px
export const Probe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Bleed>
      <SiteHeader
        brand={brand}
        links={longLinks}
        actions={actions}
        phoneAction={phoneAction}
      />
      <main id="main" tabIndex={-1}>
        <Page />
      </main>
    </Bleed>
  ),
};

// For tests/interactions.spec.ts only: a Button that removes the header, so the test sees --os-header-offset go with it
export const UnmountProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: function Render() {
    const [shown, setShown] = useState(true);
    return (
      <Bleed>
        {shown && <SiteHeader brand={brand} links={links} />}
        <Button size="medium" type="secondary" state="enabled" label="Remove Header" onClickButton={() => setShown(false)} />
      </Bleed>
    );
  },
};

// Stands in for a browser that opens a page already scrolled to its #hash (the story draws after the page loads, so the
// browser's own jump has passed). It scrolls first and lets the scroll event pass, and only then says the header may mount,
// so the header can only know it is scrolled by reading the scroll position when it mounts (a scroll after that would
// reach its listener and hide a missing mount read).
const useOpenedAtHash = () => {
  const atHash = location.hash === "#far-heading";
  const [ready, setReady] = useState(!atHash);
  useLayoutEffect(() => {
    if (!atHash) return;
    const done = () => requestAnimationFrame(() => setReady(true));
    window.addEventListener("scroll", done, { once: true });
    // The header mounting pushes the page down; without this the browser scrolls to keep the view, and that scroll event would
    // reach the header's listener. 200px short of the heading, so the header's own #hash correction has nothing to do either.
    document.documentElement.style.overflowAnchor = "none";
    window.scrollTo({ top: 1300, behavior: "instant" });
    return () => window.removeEventListener("scroll", done);
  }, [atHash]);
  return ready;
};

// For tests/interactions.spec.ts only: a page tall enough to scroll, with stripes for the glass to blur and a heading far down.
// Pick the surface with `&args=surface:glass` in the story URL.
export const Surfaces: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  args: { surface: "clear-until-scrolled" },
  render: function Render(args) {
    const ready = useOpenedAtHash();
    return (
    <Bleed>
      {ready && <SiteHeader {...args} brand={brand} links={links} actions={actions} phoneAction={phoneAction} />}
      <main
        id="main"
        tabIndex={-1}
        style={{ height: 3000, backgroundImage: "repeating-linear-gradient(90deg, #888 0 40px, #ccc 40px 80px)" }}
      >
        <h2 id="far-heading" style={{ position: "relative", top: 1500 }}>
          Far down the page
        </h2>
      </main>
    </Bleed>
    );
  },
};

const ToneCopy = ({ title }: { title: string }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 12, minHeight: 240 }}>
    <Heading level={2}>{title}</Heading>
    <Paragraph tone="secondary">Dana Lee sets up the workspace once. Every team gets the same shared plan.</Paragraph>
  </div>
);

// Room below the last section, so the tests can scroll every section past the bar
const toneRoom = <div style={{ height: 1600 }} />;

// The name as text, in the text color, so the brand reads on both tones
const toneBrand = { href: "/", name: "Acme" };

// The bar takes the tone of what is under its bottom edge: dark over the inverse section, and over the turning section
// once it has turned. The shot is at the top, over the page.
export const FollowsTheTone: Story = {
  name: "Follows the tone",
  render: () => (
    <Bleed>
      <SiteHeader surface="clear" followTone brand={toneBrand} links={links} actions={actions} phoneAction={phoneAction} />
      <SiteSection id="page">
        <ToneCopy title="Plans that grow with Acme" />
      </SiteSection>
      <SiteSection tone="inverse" id="inverse">
        <ToneCopy title="One plan for every team" />
      </SiteSection>
      <SiteSection id="between">
        <ToneCopy title="Owners for every step" />
      </SiteSection>
      <SiteSection toneTurn id="turns">
        <ToneCopy title="Ship on the same day" />
      </SiteSection>
      <SiteSection id="after">
        <ToneCopy title="Start with Acme today" />
      </SiteSection>
      {toneRoom}
    </Bleed>
  ),
};

// The same bar over a dark first section, pulled up under it: the bar is dark at the top of the page, as the shot shows.
// It turns to the page tone once the page section is under it.
export const DarkUnderTheBar: Story = {
  name: "Dark under the bar",
  render: () => (
    <Bleed>
      <SiteHeader surface="clear" followTone brand={toneBrand} links={links} actions={actions} phoneAction={phoneAction} />
      <SiteSection tone="inverse" underHeader id="inverse-first">
        <ToneCopy title="One plan for every team" />
      </SiteSection>
      <SiteSection id="page">
        <ToneCopy title="Plans that grow with Acme" />
      </SiteSection>
      {toneRoom}
    </Bleed>
  ),
};

// For tests/interactions.spec.ts only: the Follows the tone page with any surface (`&args=surface:glass`), or with a
// turning section first, pulled up under the bar, so it is under the bar when it turns (`&args=turnFirst:!true`)
export const FollowsTheToneProbe: StoryObj<React.ComponentProps<typeof SiteHeader> & { turnFirst?: boolean }> = {
  tags: ["!dev", "!autodocs", "test-only"],
  args: { surface: "clear", turnFirst: false },
  render: ({ turnFirst, ...args }) => (
    <Bleed>
      <SiteHeader {...args} followTone brand={toneBrand} links={links} actions={actions} phoneAction={phoneAction} />
      {turnFirst && (
        <SiteSection toneTurn underHeader id="first">
          <ToneCopy title="Ship on the same day" />
        </SiteSection>
      )}
      <SiteSection id="page">
        <ToneCopy title="Plans that grow with Acme" />
      </SiteSection>
      <SiteSection tone="inverse" id="inverse">
        <ToneCopy title="One plan for every team" />
      </SiteSection>
      <SiteSection id="between">
        <ToneCopy title="Owners for every step" />
      </SiteSection>
      <SiteSection toneTurn id="turns">
        <ToneCopy title="Ship on the same day" />
      </SiteSection>
      <SiteSection id="after">
        <ToneCopy title="Start with Acme today" />
      </SiteSection>
      {toneRoom}
    </Bleed>
  ),
};
