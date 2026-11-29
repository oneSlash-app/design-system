import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import DropZone from "../components/dropZone";
import FormField from "../components/formField";
import Paragraph from "../components/paragraph";
import UserImage from "../components/userImage";
import { Stack } from "../components/layout";
import type { FileRejection } from "../internal/dropZone";

const meta: Meta<typeof DropZone> = {
  title: "Components/DropZone",
  component: DropZone,
};

export default meta;
type Story = StoryObj<typeof DropZone>;

const MB = 1024 * 1024;

// The caller turns each reason into words and shows them under the zone
function say(rejections: FileRejection[]): string {
  const [first] = rejections;
  if (first.reason === "type") return `${first.name} is not a JPG, PNG or WebP picture.`;
  if (first.reason === "size") return `${first.name} is over 5 MB.`;
  return "Choose one picture at a time.";
}

function PictureBox() {
  const [error, setError] = useState<string | undefined>();
  const [name, setName] = useState<string | undefined>();
  return (
    <div style={{ maxWidth: "420px" }}>
      <FormField id="picture" label="Profile picture" error={error} help={name ? `Chosen: ${name}` : undefined}>
        {(f) => (
          <DropZone
            id="picture-zone"
            aria-describedby={f['aria-describedby']}
            aria-invalid={f['aria-invalid']}
            status={error}
            label="Drop a picture here"
            hint="JPG, PNG or WebP, up to 5 MB"
            accept={["image/jpeg", "image/png", "image/webp"]}
            maxBytes={5 * MB}
            onFiles={(files) => {
              setError(undefined);
              setName(files[0].name);
            }}
            onReject={(r) => setError(say(r))}
          />
        )}
      </FormField>
    </div>
  );
}

// One picture. A drop or the Choose File button; a wrong file shows its reason under the zone.
export const Picture: Story = {
  tags: ["shell"],
  render: () => <PictureBox />,
};

// Several files, up to five
export const Files: Story = {
  tags: ["shell"],
  render: () => (
    <div style={{ maxWidth: "420px" }}>
      <DropZone
        id="files-zone"
        label="Drop files here"
        hint="PDF or text, up to 10 MB each, five at most"
        accept={[".pdf", ".txt"]}
        maxBytes={10 * MB}
        multiple
        maxFiles={5}
        onFiles={() => {}}
      />
    </div>
  ),
};

// A row with the current picture, the Button and the hint. The whole row takes a drop.
export const Compact: Story = {
  tags: ["shell"],
  render: () => (
    <div style={{ maxWidth: "420px" }}>
      <DropZone
        id="compact-zone"
        label="Profile picture"
        size="compact"
        hint="JPG or PNG, up to 5 MB"
        accept={["image/jpeg", "image/png"]}
        maxBytes={5 * MB}
        onFiles={() => {}}
      >
        <UserImage userHandle="Dana Lee" size={48} decorative />
      </DropZone>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={{ maxWidth: "420px" }}>
      <DropZone id="disabled-zone" label="Drop a picture here" hint="Uploads are paused" disabled onFiles={() => {}} />
    </div>
  ),
};

// The play drags a file over the zone, so the shot shows the drag state
const dragOver = (canvasElement: HTMLElement, selector: string) => {
  const transfer = new DataTransfer();
  transfer.items.add(new File(["x"], "photo.png", { type: "image/png" }));
  canvasElement.querySelector(selector)?.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true, dataTransfer: transfer }));
};

export const Dragging: Story = {
  tags: ["shell"],
  render: () => (
    <div style={{ maxWidth: "420px" }}>
      <DropZone id="drag-zone" label="Drop a picture here" hint="JPG, PNG or WebP, up to 5 MB" accept={["image/*"]} onFiles={() => {}} />
    </div>
  ),
  play: async ({ canvasElement }) => dragOver(canvasElement, "#drag-zone"),
};

export const DraggingCompact: Story = {
  render: () => (
    <div style={{ maxWidth: "420px" }}>
      <DropZone id="drag-compact" label="Profile picture" size="compact" hint="JPG or PNG, up to 5 MB" onFiles={() => {}}>
        <UserImage userHandle="Dana Lee" size={48} decorative />
      </DropZone>
    </div>
  ),
  play: async ({ canvasElement }) => dragOver(canvasElement, "#drag-compact"),
};

// Test-only: prints the last call of each callback. Args (`multiple:!true`, `disabled:!true`) come from the URL.
function Probe({ multiple, disabled }: { multiple?: boolean; disabled?: boolean }) {
  const [files, setFiles] = useState("(none)");
  const [rejected, setRejected] = useState("(none)");
  const [calls, setCalls] = useState(0);
  return (
    <Stack gap="large">
      <DropZone
        id="probe"
        label="Drop a picture here"
        hint="PNG, up to 1 KB"
        accept={["image/png"]}
        maxBytes={1024}
        multiple={multiple}
        maxFiles={multiple ? 5 : undefined}
        disabled={disabled}
        onFiles={(f) => {
          setCalls((c) => c + 1);
          setFiles(f.map((x) => x.name).join(", "));
        }}
        onReject={(r) => setRejected(r.map((x) => `${x.name}:${x.reason}`).join(", "))}
      />
      <Paragraph>
        Files: <span data-testid="files">{files}</span>. Calls: <span data-testid="calls">{calls}</span>. Rejected: <span data-testid="rejected">{rejected}</span>
      </Paragraph>
    </Stack>
  );
}

export const DropZoneProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: (_args, { args }) => <Probe {...(args as { multiple?: boolean; disabled?: boolean })} />,
  args: { multiple: false, disabled: false },
};
