import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import SegmentedControl from "../components/segmentedControl";

const meta: Meta<typeof SegmentedControl> = {
  title: "Components/SegmentedControl",
  component: SegmentedControl,
  argTypes: {
    size: { control: "select", options: ["medium", "small", "tiny"] },
    "aria-label": { control: "text" },
    disabled: { control: "boolean" },
  },
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof SegmentedControl>;

const options = [
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

const Wrapper = (args: any) => {
  const [value, setValue] = useState<string>(args.value);
  return <SegmentedControl {...args} value={value} onChange={setValue} />;
};

export const Default: Story = {
  render: (args) => <Wrapper {...args} />,
  args: { options, value: "month", "aria-label": "Range" },
};

export const Small: Story = {
  render: (args) => <Wrapper {...args} />,
  args: { options, value: "week", "aria-label": "Range", size: "small" },
};

export const Fit: Story = {
  render: (args) => <Wrapper {...args} />,
  args: { options, value: "week", "aria-label": "Range", size: "small", width: "fit" },
};

// Shows its value and takes no press, e.g. a setting only an admin can change
export const Disabled: Story = {
  render: (args) => <Wrapper {...args} />,
  args: { options, value: "month", "aria-label": "Range", size: "small", disabled: true },
};
