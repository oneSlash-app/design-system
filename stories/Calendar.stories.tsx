import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Calendar from "../components/calendar";

const meta: Meta<typeof Calendar> = {
  title: "Components/Calendar",
  component: Calendar,
};

export default meta;
type Story = StoryObj<typeof Calendar>;

function InlineBox() {
  const [value, setValue] = useState("2026-11-16");
  return <Calendar id="start" aria-label="Start date" value={value} onChange={setValue} min="2026-11-03" max="2026-11-27" />;
}

// On the page, not in a Popover. Days before Nov 3 and after Nov 27 cannot be picked.
export const Inline: Story = {
  render: () => <InlineBox />,
};
