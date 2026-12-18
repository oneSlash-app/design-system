import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import CardGrid from "../components/cardGrid";
import Card from "../components/card";

const meta: Meta<typeof CardGrid> = {
  title: "Components/CardGrid",
  component: CardGrid,
};

export default meta;
type Story = StoryObj<typeof CardGrid>;

// A drawing of a set width and height stands in for a photo, so each card in the masonry has its own shape
const picture = (width: number, height: number, fill: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'%3E%3Crect width='${width}' height='${height}' fill='%23${fill}'/%3E%3Ccircle cx='${width * 0.7}' cy='${height * 0.3}' r='${Math.min(width, height) / 8}' fill='%23f2c46d'/%3E%3C/svg%3E`;

const projects = [
  { title: "Planning board", size: [400, 300], fill: "dfe9f2" },
  { title: "Mobile app", size: [300, 450], fill: "efe4d6" },
  { title: "Help center", size: [400, 400], fill: "e3efe6" },
  { title: "Team calendar", size: [400, 225], fill: "ece3f0" },
  { title: "Notes search", size: [300, 400], fill: "f2e6dc" },
  { title: "Plan agent", size: [400, 500], fill: "dfe9f2" },
  { title: "Status page", size: [400, 260], fill: "e3efe6" },
  { title: "Sign in", size: [300, 300], fill: "efe4d6" },
  { title: "Billing", size: [400, 320], fill: "ece3f0" },
  { title: "Reports", size: [300, 420], fill: "f2e6dc" },
  { title: "Onboarding", size: [400, 240], fill: "dfe9f2" },
  { title: "Settings", size: [400, 380], fill: "e3efe6" },
];

const projectCards = projects.map(({ title, size: [width, height], fill }) => (
  <Card
    key={title}
    look="open"
    href={`#${title.toLowerCase().replace(/ /g, "-")}`}
    picture={<img src={picture(width, height, fill)} width={width} height={height} alt="" style={{ display: "block", width: "100%", height: "auto" }} />}
    title={title}
    meta="Acme"
  />
));

const Page = ({ children }: { children: React.ReactNode }) => <div style={{ padding: 24, maxWidth: 1200 }}>{children}</div>;

export const ThreeAcross: Story = {
  name: "Three across",
  render: () => (
    <Page>
      <CardGrid>
        <Card icon="Sparkles" title="Plans write themselves" body="Acme drafts the plan from the notes your team already keeps." />
        <Card icon="Users" title="One plan for every team" body="Dana Lee shares it once. Every team sees the same plan." />
        <Card icon="Search" title="Search every note" body="Find a plan by any word in it." />
        <Card icon="Calendar" title="Dates that move together" body="Move one task and the rest follow." />
        <Card icon="Bot" title="An agent that knows the plan" body="Ask it what is late and who owns it." />
      </CardGrid>
    </Page>
  ),
};

// Hairlines between open cards, across the rows and the columns, with no gap fill.
export const FourAcrossRuled: Story = {
  name: "Four across ruled with open cards",
  render: () => (
    <Page>
      <CardGrid columns={4} ruled>
        <Card look="open" number={1} title="Write it down" body="Keep notes where the team works." />
        <Card look="open" number={2} title="Turn notes into a plan" body="Acme reads the notes and drafts a plan with dates and owners." />
        <Card look="open" number={3} title="Share it" body="One link for every team." />
        <Card look="open" number={4} title="Keep it current" body="The plan moves when the notes do." />
        <Card look="open" number={5} title="Ask the agent" body="It knows what is late and who owns it." />
        <Card look="open" number={6} title="Look back" body="See how each plan changed." />
      </CardGrid>
    </Page>
  ),
};

// Pictures of different shapes stack in columns with no holes. Tab goes through the cards in list order.
export const Masonry: Story = {
  name: "Masonry of twelve project cards",
  render: () => (
    <Page>
      <CardGrid arrangement="masonry">{projectCards}</CardGrid>
    </Page>
  ),
};

// Shot at 375px only (the "phone" tag): two columns.
export const MasonryOnAPhone: Story = {
  name: "Masonry on a phone",
  tags: ["phone"],
  render: () => (
    <Page>
      <CardGrid arrangement="masonry">{projectCards.slice(0, 6)}</CardGrid>
    </Page>
  ),
};

const flowCards = [
  <Card key="notes" title="Your notes" body="The team writes them where it works." />,
  <Card key="agent" title="The agent" body="It reads the notes and drafts a plan." />,
  <Card key="review" title="Your review" body="Dana Lee checks the plan and signs it off." />,
  <Card key="plan" title="The plan" body="Every team sees the same dates and owners." />,
];

// Steps in order: one row with arrows from lg, a column with arrows down below it. The arrows are not read.
export const Flow: Story = {
  name: "Flow of four steps",
  render: () => (
    <Page>
      <CardGrid arrangement="flow">{flowCards}</CardGrid>
    </Page>
  ),
};

// Shot at 375px only (the "phone" tag): one column with arrows down.
export const FlowOnAPhone: Story = {
  name: "Flow on a phone",
  tags: ["phone"],
  render: () => (
    <Page>
      <CardGrid arrangement="flow">{flowCards}</CardGrid>
    </Page>
  ),
};

// For tests/interactions.spec.ts only: swap a card for a taller one (same count), switch to a div, to grid, or take the grid away.
const Changing = () => {
  const [swapped, setSwapped] = React.useState(false);
  const [asDiv, setAsDiv] = React.useState(false);
  const [masonry, setMasonry] = React.useState(true);
  const [shown, setShown] = React.useState(true);
  const cards = projectCards.slice(0, 6);
  const tall = (
    <Card key="tall" look="open" href="#tall" picture={<img src={picture(300, 600, "ece3f0")} width={300} height={600} alt="" style={{ display: "block", width: "100%", height: "auto" }} />} title="Tall card" meta="Acme" />
  );
  return (
    <Page>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button type="button" onClick={() => setSwapped(true)}>Swap</button>
        <button type="button" onClick={() => setAsDiv(true)}>As div</button>
        <button type="button" onClick={() => setMasonry(false)}>Grid</button>
        <button type="button" onClick={() => setShown(false)}>Remove</button>
      </div>
      {shown && (
        <CardGrid arrangement={masonry ? "masonry" : "grid"} as={asDiv ? "div" : "ul"}>
          {swapped ? [cards[0], tall, ...cards.slice(2)] : cards}
        </CardGrid>
      )}
    </Page>
  );
};

export const ChangingCards: Story = {
  name: "Changing cards",
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Changing />,
};
