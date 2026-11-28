import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import FileChip from "../components/fileChip";
import { Stack } from "../components/layout";

const meta: Meta<typeof FileChip> = {
  title: "Components/FileChip",
  component: FileChip,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "560px" }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof FileChip>;

export const States: Story = {
  render: () => (
    <Stack gap="medium" align="start">
      <FileChip name="plan.pdf" kind="PDF" meta="2.1 MB" href="/files/plan" />
      <FileChip name="notes.txt" kind="TXT" meta="4 KB" onClick={() => {}} onRemove={() => {}} />
      <FileChip name="budget.xlsx" kind="XLS" meta="Uploading" state="uploading" onRemove={() => {}} />
      <FileChip name="photo.png" kind="PNG" meta="Upload failed" state="failed" onRemove={() => {}} />
      <FileChip name="sent-contract.pdf" kind="PDF" meta="1 MB" />
      <FileChip
        name="a-very-long-file-name-that-would-stretch-the-row-if-it-were-not-cut-at-the-end-of-the-line.pdf"
        kind="PDF"
        meta="9 MB"
        onRemove={() => {}}
      />
    </Stack>
  ),
};

// For tests/interactions.spec.ts: the remove button calls onRemove, which drops the chip here
function RemoveProbeBox() {
  const [names, setNames] = useState(["plan.pdf", "notes.txt"]);
  return (
    <Stack gap="medium" align="start">
      {names.map((name) => (
        <FileChip key={name} name={name} meta="1 MB" onRemove={() => setNames((n) => n.filter((x) => x !== name))} />
      ))}
    </Stack>
  );
}

export const RemoveProbe: Story = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <RemoveProbeBox />,
};
