import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Quote from "../components/quote";

const meta: Meta<typeof Quote> = {
  title: "Components/Quote",
  component: Quote,
  argTypes: {
    size: { control: "select", options: ["large", "medium"] },
  },
};

export default meta;
type Story = StoryObj<typeof Quote>;

// One quote that makes a section's point: the words large, the person under them
export const Large: Story = {
  args: {
    size: "large",
    words: "We stopped holding a status meeting. Everyone reads the channel on Monday and knows where each task stands.",
    name: "Mia Park",
    detail: "Head of Support, Harbor Studio",
  },
};

// A quote among others: the person first, so names line up in a grid
export const Medium: Story = {
  args: {
    words: "A new engineer searched our notes on day one and found why we chose the queue we use.",
    name: "Leo Grant",
    detail: ["Engineering Manager", "Tindrel Labs"],
  },
  decorators: [(Story) => <div style={{ width: 300 }}><Story /></div>],
};
