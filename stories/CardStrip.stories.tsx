import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import CardStrip from "../components/cardStrip";
import Card from "../components/card";
import Surface from "../components/surface";
import Tag from "../components/tag";

const meta: Meta<typeof CardStrip> = {
  title: "Components/CardStrip",
  component: CardStrip,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof CardStrip>;

// A small piece of real UI on top of each card, as a demo card has
const mock = (tag: string, line: string, meta: string) => (
  <Surface padding="medium">
    <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
      <Tag variant="contained" size="small" label={tag} />
      <span className="text-body2 text-fg-primary">{line}</span>
      <span className="font-mono text-caption text-fg-secondary">{meta}</span>
    </div>
  </Surface>
);

// Each card is a link, so Tab stops on it
const cards = [
  { id: "plans", label: "Plans", title: "One plan for every team", body: "Every team sees the same plan, and what changed since yesterday.", tag: "On track", line: "Spring release plan", meta: "Mar 4 · Dana Lee" },
  { id: "owners", label: "Owners", title: "Every task has one owner", body: "The name and the date sit under each task.", tag: "Dana Lee", line: "Write the launch notes", meta: "Due Mar 6" },
  { id: "notes", label: "Notes", title: "Notes beside the work", body: "Meeting notes link to the tasks they talk about.", tag: "3 links", line: "Weekly sync", meta: "Mar 3 · 5 people" },
  { id: "status", label: "Status", title: "See where each plan stands", body: "A tag on each plan shows if it is on track, late or done.", tag: "Late", line: "Pricing page", meta: "2 days over" },
  { id: "agent", label: "Agent", title: "An agent that knows the plan", body: "Ask what is late and get an answer with links.", tag: "Ask", line: "What is late this week?", meta: "2 tasks" },
  { id: "summary", label: "Summary", title: "The week at a glance", body: "Every Friday, a short note of what moved and what is still open.", tag: "Friday", line: "Week 10 summary", meta: "12 done · 3 open" },
];

const Strip = ({ count = cards.length }: { count?: number }) => (
  <div style={{ padding: "48px 0" }}>
    <CardStrip aria-label="What Acme can do">
      {cards.slice(0, count).map((c) => (
        <Card key={c.id} look="open" href={`#${c.id}`} picture={mock(c.tag, c.line, c.meta)} label={c.label} title={c.title} body={c.body} />
      ))}
    </CardStrip>
  </div>
);

// Moves slowly to the left and starts over. The snapshot is the strip held at its start.
export const SixCards: Story = {
  name: "Six cards",
  render: () => <Strip />,
};

// With reduced motion nothing moves: no Button, no copy, and the row scrolls sideways
export const ReducedMotion: Story = {
  name: "Reduced motion",
  tags: ["reduced-motion"],
  render: () => <Strip />,
};

export const OnAPhone: Story = {
  name: "On a phone",
  tags: ["phone"],
  render: () => <Strip />,
};

// For tests/interactions.spec.ts: one set of three cards is narrower than a wide window, so copies fill the rest
export const ThreeCards: Story = {
  name: "Three cards",
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Strip count={3} />,
};
