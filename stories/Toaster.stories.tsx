import React, { useEffect, useRef } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Toaster, { toast, dismissToast } from "../components/toaster";
import Button from "../components/button";

const meta: Meta<typeof Toaster> = {
  title: "Components/Toaster",
  component: Toaster,
};

export default meta;
type Story = StoryObj<typeof Toaster>;

// Opens three toasts on first render and closes every toast it opened when the story unmounts
const StackDemo = () => {
  const ids = useRef<string[]>([]);
  const show = (input: Parameters<typeof toast>[0]) => ids.current.push(toast(input));
  useEffect(() => {
    show({ type: "success", message: "Q3 plan deleted" });
    show({ type: "info", message: "Sync runs every hour", secondMessage: "The next one starts at 1:00 PM." });
    show({ type: "error", message: "Could not upload photo.jpg" });
    return () => {
      ids.current.forEach(dismissToast);
      ids.current = [];
    };
  }, []);
  return (
    <div>
      <Button size="medium" type="primary" state="enabled" label="Show a toast" onClickButton={() => show({ type: "success", message: "Invite sent" })} />
      <Toaster />
    </div>
  );
};

export const Stack: Story = {
  render: () => <StackDemo />,
};

// For tests/interactions.spec.ts: each button fires toasts in its own way; the last one fires on mount
type AnnouncerProbeArgs = { onMount: boolean };
const AnnouncerProbeDemo = ({ onMount }: AnnouncerProbeArgs) => {
  const ids = useRef<string[]>([]);
  const show = (input: Parameters<typeof toast>[0]) => ids.current.push(toast(input));
  useEffect(() => {
    if (onMount) show({ type: "success", message: "Workspace ready" });
    return () => {
      ids.current.forEach(dismissToast);
      ids.current = [];
    };
  }, [onMount]);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
      <Button size="small" type="secondary" state="enabled" label="One Toast" onClickButton={() => show({ type: "success", message: "Invite sent" })} />
      <Button
        size="small"
        type="secondary"
        state="enabled"
        label="Three Toasts"
        onClickButton={() => {
          show({ type: "success", message: "Q3 plan deleted" });
          show({ type: "info", message: "Sync runs every hour", secondMessage: "The next one starts at 1:00 PM." });
          show({ type: "warning", message: "Two seats left" });
        }}
      />
      <Button size="small" type="secondary" state="enabled" label="Same Toast Twice" onClickButton={() => { show("Copied"); show("Copied"); }} />
      <Button size="small" type="secondary" state="enabled" label="Error Toast" onClickButton={() => show({ type: "error", message: "Could not upload photo.jpg" })} />
      <Toaster />
    </div>
  );
};

export const AnnouncerProbe: StoryObj<AnnouncerProbeArgs> = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  args: { onMount: false },
  render: (args) => <AnnouncerProbeDemo {...args} />,
};
