import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Paragraph from "../components/paragraph";
import Button from "../components/button";
import { Stack } from "../components/layout";

const meta: Meta<typeof Paragraph> = {
  title: "Components/Paragraph",
  component: Paragraph,
};

export default meta;
type Story = StoryObj<typeof Paragraph>;

// `tone="inherit"` takes the parent's color, here the secondary color of the block around it
export const InheritTone: Story = {
  render: () => (
    <blockquote className="text-fg-secondary">
      <Paragraph tone="inherit" size="body2" measure="none">
        This line takes the color of the quote around it.
      </Paragraph>
    </blockquote>
  ),
};

function StatusView() {
  const [done, setDone] = useState(0);
  return (
    <Stack gap="medium" align="start">
      <Paragraph role="status" tone="secondary" size="body2" measure="none">
        {done} of 3 pages imported.
      </Paragraph>
      <Button size="medium" type="secondary" state="enabled" label="Import next page" onClickButton={() => setDone((n) => Math.min(3, n + 1))} />
    </Stack>
  );
}

// `role="status"` reads the new text aloud when it changes. The line is on the page before the first change.
export const Status: Story = {
  render: () => <StatusView />,
};
