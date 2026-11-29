import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import SidePane from "../components/sidePane";
import IconButton from "../components/iconButton";
import Paragraph from "../components/paragraph";
import TitleBar from "../components/titleBar";

const meta: Meta<typeof SidePane> = {
  title: "Components/SidePane",
  component: SidePane,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof SidePane>;

// A page with a document open beside it. From lg up the pane's start edge is a handle: drag it, or
// focus it and press the arrow keys (16px a step), Home and End.
function ResizableBox() {
  const [open, setOpen] = useState(true);
  const [width, setWidth] = useState(448);
  return (
    <div style={{ margin: "-1rem", display: "flex", height: "100dvh" }}>
      {/* Below lg the open pane takes the page's place, as in AppShell */}
      <div style={{ flex: 1, minWidth: 0, padding: "24px" }} className={open ? "hidden lg:block" : undefined}>
        <TitleBar
          title="Launch plan"
          actions={
            <IconButton color="iconOnly" state={open ? "selected" : "enabled"} size="medium" iconName="FileText" ariaLabel="Brief" aria-expanded={open} onClick={() => setOpen(true)} />
          }
        />
        <div style={{ marginTop: "16px" }}>
          <Paragraph tone="secondary">Ben Carter: the brief is in the pane. Leave notes on anything that needs a change.</Paragraph>
        </div>
      </div>
      {open && (
        <SidePane title="Brief" onClose={() => setOpen(false)} width={width} onWidthChange={setWidth}>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <Paragraph measure="none">Acme ships the new home page on Friday. Omar Reyes owns the copy and Dana Lee the screens.</Paragraph>
            <Paragraph measure="none" tone="secondary">The pane stays beside the page, so the thread and the brief read together.</Paragraph>
          </div>
        </SidePane>
      )}
    </div>
  );
}

// Also shot at 375px by tests/stories.spec.ts (the "shell" tag): there the pane takes the whole width
export const Resizable: Story = {
  tags: ["shell"],
  render: () => <ResizableBox />,
};
