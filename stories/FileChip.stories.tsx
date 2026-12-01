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

const picture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23dfe9f2'/%3E%3Ccircle cx='120' cy='32' r='14' fill='%23f2c46d'/%3E%3Cpath d='M0 90 50 60l40 22 30-18 40 24v32H0z' fill='%232f6b4f'/%3E%3C/svg%3E";

// A thumbnail takes the place of `kind`. Uploading and failed keep their marks; a picture that does not load shows `kind`.
export const Thumbnails: Story = {
  render: () => (
    <Stack gap="medium" align="start">
      <FileChip name="hills.png" kind="PNG" thumbnail={picture} meta="2.1 MB" onRemove={() => {}} />
      <FileChip name="uploading.png" kind="PNG" thumbnail={picture} meta="Uploading" state="uploading" onRemove={() => {}} />
      <FileChip name="too-large.png" kind="PNG" thumbnail={picture} meta="Upload failed" state="failed" onRemove={() => {}} />
      <FileChip name="broken.png" kind="PNG" thumbnail="data:image/png;base64,bm90IGFuIGltYWdl" meta="4 KB" onRemove={() => {}} />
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

// For tests/interactions.spec.ts only: the buttons change one chip's thumbnail URL
function ThumbnailProbeBox() {
  const [url, setUrl] = useState("data:image/png;base64,bm90IGFuIGltYWdl");
  return (
    <>
      <FileChip name="hills.png" kind="PNG" thumbnail={url} />
      <button type="button" onClick={() => setUrl(picture)}>
        Good URL
      </button>
      <button type="button" onClick={() => setUrl("data:image/png;base64,bm90IGFuIGltYWdl")}>
        Broken URL
      </button>
    </>
  );
}

export const ThumbnailProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <ThumbnailProbeBox />,
};
