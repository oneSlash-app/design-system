import React from "react";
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
