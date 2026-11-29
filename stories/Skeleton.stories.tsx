import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Skeleton from "../components/skeleton";

const meta: Meta<typeof Skeleton> = {
  title: "Components/Skeleton",
  component: Skeleton,
  argTypes: {
    variant: { control: "select", options: ["text", "block", "circle"] },
    width: { control: "select", options: ["full", "large", "medium", "small"] },
    height: { control: "select", options: ["small", "medium", "large"] },
    lines: { control: "number" },
    label: { control: "text" },
  },
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof Skeleton>;

export const Default: Story = { args: { label: "Loading invoices" } };

// The three shapes, with a stack of text lines and each block height
export const Shapes: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Skeleton lines={3} />
      <Skeleton variant="circle" />
      <Skeleton variant="block" height="small" width="large" />
      <Skeleton variant="block" height="medium" width="medium" />
      <Skeleton variant="block" height="large" width="small" />
      <Skeleton label="Loading invoices" />
    </div>
  ),
};
