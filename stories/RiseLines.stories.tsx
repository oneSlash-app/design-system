import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { RiseLines } from "../internal/riseLines";

const meta: Meta<typeof RiseLines> = {
  title: "RiseLinesProbe",
  component: RiseLines,
};

export default meta;
type Story = StoryObj<typeof RiseLines>;

const lines = ["Less noise.", "More living."];

// For tests/interactions.spec.ts only
export const Rise: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  parameters: { layout: "fullscreen" },
  render: () => (
    <div>
      <h1 id="top" className="text-h1">
        <RiseLines lines={lines} motion="rise" />
      </h1>
      <div style={{ height: 2400 }} />
      <h2 id="far" className="text-h2">
        <RiseLines lines={lines} motion="rise" />
      </h2>
      <div style={{ height: 1200 }} />
    </div>
  ),
};
