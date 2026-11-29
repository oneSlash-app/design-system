import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Breadcrumb from "../components/breadcrumb";

const meta: Meta<typeof Breadcrumb> = {
  title: "Components/Breadcrumb",
  component: Breadcrumb,
};

export default meta;
type Story = StoryObj<typeof Breadcrumb>;

export const Trail: Story = {
  args: {
    items: [
      { label: "Docs", href: "/docs" },
      { label: "Components", href: "/docs/components" },
      { label: "Code Block" },
    ],
  },
};

// Also shot at 375px: a long last label wraps and the page does not scroll sideways
export const LongLabels: Story = {
  tags: ["shell"],
  args: {
    items: [
      { label: "Docs", href: "/docs" },
      { label: "Components", href: "/docs/components" },
      { label: "A very long page title that keeps going well past the width of a phone" },
    ],
  },
};
