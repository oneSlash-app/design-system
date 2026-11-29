import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Progress from "../components/progress";

const meta: Meta<typeof Progress> = {
  title: "Components/Progress",
  component: Progress,
  argTypes: {
    label: { control: "text" },
    value: { control: "number" },
    max: { control: "number" },
    valueText: { control: "text" },
    unit: { control: "text" },
    kind: { control: "select", options: ["limit", "share"] },
    warnAt: { control: "number" },
    hideLabel: { control: "boolean" },
    size: { control: "select", options: ["small", "medium"] },
  },
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof Progress>;

export const Default: Story = {
  args: { id: "progress-default", label: "Responses", value: 500, max: 1000, unit: "responses" },
};

// Below the warning share, near the limit, at the limit, and over it
export const Levels: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Progress id="progress-levels-ok" label="Responses" value={500} max={1000} unit="responses" />
      <Progress id="progress-levels-warn" label="Seats" value={85} max={100} unit="seats" size="small" />
      <Progress id="progress-levels-limit" label="Storage" value={1000} max={1000} unit="MB" />
      <Progress id="progress-levels-over" label="Responses" value={1240} max={1000} unit="responses" />
    </div>
  ),
};

export const NoLimit: Story = {
  args: { id: "progress-nolimit", label: "Responses", value: 340, max: null, unit: "responses" },
};

// A part of a total: the main color and no status words, even for most of the total or all of it
export const Share: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Progress id="progress-share-part" kind="share" label="Atlas Large" value={512} max={1240} unit="responses" />
      <Progress id="progress-share-most" kind="share" label="Birch 4" value={1100} max={1240} unit="responses" />
      <Progress id="progress-share-all" kind="share" label="Atlas Medium" value={1240} max={1240} unit="responses" />
      <Progress id="progress-share-small" kind="share" label="Elm" value={4} max={1240} unit="responses" />
    </div>
  ),
};
