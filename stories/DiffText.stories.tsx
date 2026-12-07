import type { Meta, StoryObj } from "@storybook/react";
import DiffText, { diffWords } from "../components/diffText";

const meta: Meta<typeof DiffText> = {
  title: "Components/DiffText",
  component: DiffText,
  argTypes: {
    label: { control: "text" },
  },
  decorators: [(Story) => <div style={{ width: 360, maxWidth: "100%" }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof DiffText>;

const draft = "Hi Ben, can you send the report before Friday? I need it for the review.";
const rewrite = "Hi Ben, could you send me the report by Friday? I need it for the review.";

export const Changes: Story = {
  args: { label: "Suggested text", words: diffWords(draft, rewrite) },
};

export const NoChanges: Story = {
  args: { label: "Suggested text", words: diffWords(draft, draft) },
};

// Shot at 375px (the "phone" tag): one unbroken word wraps inside the block, never the page
export const LongWord: Story = {
  tags: ["phone"],
  args: {
    label: "Suggested text",
    words: diffWords("See the file at home.", `See the file at ${"a".repeat(80)} now.`),
  },
};
