import type { Meta, StoryObj } from "@storybook/react";
import Diff, { diffLines } from "../components/diff";

const meta: Meta<typeof Diff> = {
  title: "Components/Diff",
  component: Diff,
  argTypes: {
    label: { control: "text" },
    maxRows: { control: "number" },
    emptyText: { control: "text" },
    wrap: { control: "boolean" },
    lineNumbers: { control: "boolean" },
  },
  decorators: [(Story) => <div style={{ width: 520, maxWidth: "100%" }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof Diff>;

const before = `export const limits = {
  members: 5,
  projects: 3,
  exports: false,
};`;
const after = `export const limits = {
  members: 10,
  projects: 3,
  exports: true,
  support: 'email',
};`;

export const Short: Story = {
  args: { id: "diff-short", label: "limits.ts", lines: diffLines(before, after) },
};

const longLine = `const url = 'https://api.acme.example/v1/projects/4f9c2a/exports?format=csv&include=members,invoices,comments,attachments&from=2026-01-01&to=2026-11-16';`;

// Shot at 375px (the "phone" tag): the line scrolls inside its named region, never the page
export const LongLine: Story = {
  tags: ["phone"],
  args: {
    id: "diff-long-line",
    label: "exports.ts",
    lines: diffLines(`const url = '';\nexport { url };`, `${longLine}\nexport { url };`),
  },
};

// Five lines tall; the rest scrolls inside the block
export const Capped: Story = {
  args: {
    id: "diff-capped",
    label: "changelog.md",
    maxRows: 5,
    lines: diffLines(
      Array.from({ length: 12 }, (_, i) => `Entry ${i + 1}`).join("\n"),
      Array.from({ length: 12 }, (_, i) => (i % 3 === 0 ? `Entry ${i + 1} updated` : `Entry ${i + 1}`)).join("\n"),
    ),
  },
};

export const Empty: Story = {
  args: { id: "diff-empty", label: "limits.ts", lines: diffLines(before, before) },
};

// The old and the new line number before each mark
export const LineNumbers: Story = {
  args: { id: "diff-line-numbers", label: "limits.ts", lines: diffLines(before, after), lineNumbers: true },
};
