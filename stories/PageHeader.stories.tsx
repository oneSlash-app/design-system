import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import PageHeader from "../components/pageHeader";
import Button from "../components/button";
import { Cluster, Stack } from "../components/layout";

const meta: Meta<typeof PageHeader> = {
  title: "Components/PageHeader",
  component: PageHeader,
  args: {
    eyebrow: "Design Translation · 2011",
    title: "Geocentric Clock",
    lede: "The arm stays still and the numbers come to it.",
  },
  argTypes: {
    level: { control: "select", options: [1, 2, 3] },
  },
  decorators: [
    (Story) => (
      <div style={{ padding: "16px" }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof PageHeader>;

export const Default: Story = {};
/** Level 1 (the default) renders an h1 at the largest title size. */
export const Level1: Story = { args: { level: 1 } };
/** Renders an h2, one type step smaller than level 1. */
export const Level2: Story = { args: { level: 2 } };
/** Renders an h3, two type steps smaller than level 1. */
export const Level3: Story = { args: { level: 3 } };

/** A hero with a 14-word title that has one very long word, and its two actions. For tests/interactions.spec.ts: nothing may scroll sideways at 375px. */
export const LongHeadlineHero: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Stack gap="xxlarge">
      <PageHeader
        level={1}
        eyebrow="Team workspace with an AI agent"
        title="Your whole team and its agent keep every channel, task, note and decision together, however Supercalifragilisticexpialidocious it gets"
        lede="Talk in channels, follow each task in its own thread, and let the agent answer from what your team already decided."
      />
      <Cluster>
        <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
        <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
      </Cluster>
    </Stack>
  ),
};
