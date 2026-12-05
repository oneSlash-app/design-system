import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Mention from "../components/mention";
import Paragraph from "../components/paragraph";
import Surface from "../components/surface";

const meta: Meta<typeof Mention> = {
  title: "Components/Mention",
  component: Mention,
  argTypes: {
    name: { control: "text" },
    self: { control: "boolean" },
    href: { control: "text" },
  },
  decorators: [(Story) => <div style={{ width: 420, maxWidth: "100%" }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof Mention>;

export const Default: Story = {
  render: (args) => <Paragraph measure="none">Can you check the links, <Mention {...args} />?</Paragraph>,
  args: { name: "Ben Carter" },
};

// The reader is the one named
export const Self: Story = {
  render: (args) => <Paragraph measure="none"><Mention {...args} /> the pricing page is ready for your review.</Paragraph>,
  args: { name: "Dana Lee", self: true },
};

export const AsLink: Story = {
  render: (args) => <Paragraph measure="none">Ask <Mention {...args} /> for the launch plan.</Paragraph>,
  args: { name: "Omar Reyes", href: "/people/omar-reyes" },
};

// Shot at 375px (the "phone" tag): several mentions wrap with the line, on the page and on a panel
export const InText: Story = {
  tags: ["phone"],
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Paragraph measure="none">
        <Mention name="Dana Lee" self /> and <Mention name="Ben Carter" />, the copy is in. <Mention name="Acme Agent" /> can you check every link on the page before <Mention name="Omar Reyes" /> signs off?
      </Paragraph>
      <Surface padding="medium">
        <Paragraph size="body2" measure="none">
          <Mention name="Mia Park" /> moved the date. <Mention name="Dana Lee" self /> please confirm.
        </Paragraph>
      </Surface>
    </div>
  ),
};
