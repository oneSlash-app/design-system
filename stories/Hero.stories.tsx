import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Hero from "../components/hero";
import SiteSection from "../components/siteSection";
import SiteHeader from "../components/siteHeader";
import Button from "../components/button";
import Figure from "../components/figure";
import Image from "../components/image";
import { Cluster } from "../components/layout";

const meta: Meta<typeof Hero> = {
  title: "Components/Hero",
  component: Hero,
  parameters: { layout: "fullscreen" },
};

export default meta;

type Story = StoryObj<typeof Hero>;

// The story frame pads its content; a section runs edge to edge, so it takes the padding back
const Bleed = ({ children }: { children: React.ReactNode }) => <div style={{ margin: "-1rem" }}>{children}</div>;

const actions = (
  <>
    <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
    <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
  </>
);

const base = {
  title: "A shared workspace for your team and its agent",
  lede: "Plan the work in threads, keep notes the whole team can search, and ask the agent when you need an answer.",
  actions,
  note: "Start on Free with 3 members. No card needed.",
};

// A stand-in for a picture of the product. A real page passes a screenshot.
const appPicture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'%3E%3Crect width='640' height='480' fill='%23eef2f6'/%3E%3Crect width='170' height='480' fill='%23dfe7ef'/%3E%3Crect x='20' y='28' width='90' height='12' rx='6' fill='%23aab8c6'/%3E%3Crect x='20' y='72' width='120' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='20' y='100' width='100' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='20' y='128' width='110' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='200' y='28' width='180' height='14' rx='7' fill='%23aab8c6'/%3E%3Crect x='200' y='80' width='300' height='44' rx='10' fill='%23ffffff'/%3E%3Crect x='260' y='148' width='340' height='44' rx='10' fill='%232f6b4f'/%3E%3Crect x='200' y='216' width='260' height='44' rx='10' fill='%23ffffff'/%3E%3Crect x='200' y='400' width='400' height='40' rx='10' fill='%23ffffff'/%3E%3C/svg%3E";

const picture = (
  <Figure crop={4 / 3}>
    <Image src={appPicture} alt="The Acme workspace: a list of channels beside a conversation with the agent" width={640} height={480} />
  </Figure>
);

// A large brand mark in the text color. Decorative: the title names the product. Stories are not scanned by Tailwind, so the size is set as attributes.
const mark = (
  <svg aria-hidden="true" viewBox="0 0 64 64" width={256} height={256} className="text-fg-primary">
    <rect x="2" y="2" width="60" height="60" rx="16" fill="none" stroke="currentColor" strokeWidth="3" />
    <path d="M40 16 24 48" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

// The row at the bottom of a window hero: a fact, and a link down the page
const foot = (
  <Cluster justify="between">
    <span className="text-caption text-fg-secondary">3 apps live today</span>
    <a href="#about" className="text-caption text-fg-primary underline">
      Scroll down
    </a>
  </Cluster>
);

export const Centered: Story = {
  render: () => (
    <Bleed>
      <SiteSection>
        <Hero {...base} />
      </SiteSection>
    </Bleed>
  ),
};

export const Left: Story = {
  render: () => (
    <Bleed>
      <SiteSection>
        <Hero {...base} layout="left" />
      </SiteSection>
    </Bleed>
  ),
};

export const Split: Story = {
  render: () => (
    <Bleed>
      <SiteSection>
        <Hero {...base} layout="split" media={picture} />
      </SiteSection>
    </Bleed>
  ),
};

// A clear bar over a panel that fills the window: the words in the middle, the foot row at the bottom
export const WindowInAPanel: Story = {
  name: "Window in a panel",
  render: () => (
    <Bleed>
      <SiteHeader surface="clear" brand={{ href: "/", name: "Acme" }} links={[{ label: "Apps", href: "#apps" }]} />
      <SiteSection id="top" frame="panel" glow="soft" underHeader spacing="none">
        <Hero
          height="window"
          titleSize="display"
          title={["Less noise.", "More done."]}
          pill={{ label: "New: shared plans", href: "#news" }}
          lede="Acme builds apps and agents that cut the busywork, so Dana Lee's team spends its day on what matters."
          actions={<Button size="large" type="primary" state="enabled" label="See the Apps" href="#apps" />}
          foot={foot}
        />
      </SiteSection>
    </Bleed>
  ),
};

export const LargeMark: Story = {
  name: "Large mark",
  render: () => (
    <Bleed>
      <SiteSection>
        <Hero
          mark={mark}
          title="Acme Design System"
          lede="The parts, tokens and rules every Acme app is built from."
          actions={<Button size="large" type="primary" state="enabled" label="Get Started" href="#start" />}
        />
      </SiteSection>
    </Bleed>
  ),
};

export const ProductBelow: Story = {
  name: "Product below",
  render: () => (
    <Bleed>
      <SiteSection glow="rings">
        <Hero {...base} pill={{ label: "New: shared plans", href: "#news" }} media={picture} />
      </SiteSection>
    </Bleed>
  ),
};

// The shot finishes the motion, so it shows each line in place
export const RisingTitle: Story = {
  name: "Rising title",
  render: () => (
    <Bleed>
      <SiteSection>
        <Hero {...base} titleSize="display" titleMotion="rise" title={["Less noise.", "More living."]} />
      </SiteSection>
    </Bleed>
  ),
};

// Shot at 375px only (the "phone" tag). Six lines run past the window: the hero grows and cuts nothing.
// tests/interactions.spec.ts measures it.
export const LongTitleOnAPhone: Story = {
  name: "Long title on a phone",
  tags: ["phone"],
  render: () => (
    <Bleed>
      <SiteSection frame="panel" glow="soft" spacing="none">
        <Hero
          id="hero"
          height="window"
          titleSize="display"
          title={[
            "Less noise in every thread.",
            "More time for the work.",
            "One plan for every team.",
            "Notes the whole team can find.",
            "An agent that knows the plan.",
            "All of it at Acme.",
          ]}
          pill={{ label: "New: shared plans" }}
          lede="Dana Lee sets it up once. Every team gets the same shared plan."
          actions={<Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
          note="No card needed."
          foot={foot}
        />
      </SiteSection>
    </Bleed>
  ),
};

// For tests/interactions.spec.ts only: a sibling after the bar reads `--os-header-offset` and the hero's height in its own
// layout effect. Layout effects run in order and before the first paint, so what it sees is what the first paint shows.
const ReadBeforePaint = () => {
  React.useLayoutEffect(() => {
    const hero = document.querySelector("section#top");
    (window as unknown as { beforePaint: unknown }).beforePaint = {
      offset: document.documentElement.style.getPropertyValue("--os-header-offset"),
      hero: hero ? hero.getBoundingClientRect().height : -1,
    };
  }, []);
  return null;
};

export const ReadBeforeFirstPaint: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Bleed>
      <SiteHeader surface="clear" brand={{ href: "/", name: "Acme" }} links={[{ label: "Apps", href: "#apps" }]} />
      <SiteSection id="top" frame="panel" glow="soft" underHeader spacing="none">
        <Hero height="window" titleSize="display" title={["Less noise.", "More done."]} foot={foot} />
      </SiteSection>
      <ReadBeforePaint />
    </Bleed>
  ),
};
