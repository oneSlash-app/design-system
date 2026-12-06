import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import KeyCap from "../components/keyCap";
import Paragraph from "../components/paragraph";
import { Cluster, Stack } from "../components/layout";

const meta: Meta<typeof KeyCap> = {
  title: "Components/KeyCap",
  component: KeyCap,
  argTypes: {
    size: { control: "select", options: ["small", "medium"] },
  },
};

export default meta;
type Story = StoryObj<typeof KeyCap>;

export const Small: Story = {
  args: { keys: ["Cmd", "Shift", "Z"] },
};

export const Medium: Story = {
  args: { keys: ["Ctrl", "Enter"], size: "medium" },
};

// A row of a shortcut list: the action, then its keys
export const InARow: Story = {
  render: () => (
    <Stack gap="small">
      <Cluster justify="between" gap="medium">
        <Paragraph size="body2" measure="none">Undo</Paragraph>
        <KeyCap keys={["Cmd", "Z"]} />
      </Cluster>
      <Cluster justify="between" gap="medium">
        <Paragraph size="body2" measure="none">Move up a row</Paragraph>
        <Cluster gap="small">
          <KeyCap keys={["Up"]} />
          <Paragraph size="caption" tone="secondary" measure="none">or</Paragraph>
          <KeyCap keys={["K"]} />
        </Cluster>
      </Cluster>
    </Stack>
  ),
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
};
