import React, { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import SidePane, { type SidePaneHandle } from "../components/sidePane";
import IconButton from "../components/iconButton";
import Button from "../components/button";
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

// `back` goes one step up inside the pane, and `meta` is one line under the title. The pane keeps its name.
function BackAndMetaBox() {
  const [step, setStep] = useState<"plan" | "history">("history");
  const pane = useRef<SidePaneHandle>(null);
  const history = step === "history";
  return (
    <div style={{ margin: "-1rem", display: "flex", justifyContent: "flex-end", height: "100dvh" }}>
      <SidePane
        ref={pane}
        title={history ? "History" : "Plan"}
        onClose={() => {}}
        width={448}
        back={
          history ? (
            <Button
              size="small"
              type="textOnly"
              state="enabled"
              label="Back to Plan"
              decoIcon="ChevronLeft"
              onClickButton={() => {
                setStep("plan");
                // The button goes away, so the title takes focus once it shows the new step
                requestAnimationFrame(() => pane.current?.focus());
              }}
            />
          ) : undefined
        }
        meta="2 of 5 done"
      >
        <Paragraph measure="none">{history ? "Dana Lee changed the second step." : "Ship the new home page on Friday."}</Paragraph>
      </SidePane>
    </div>
  );
}

export const BackAndMeta: Story = {
  tags: ["shell"],
  render: () => <BackAndMetaBox />,
};

// `padding="none"`: for content that draws its own edges, such as code or a full-width list
export const NoPadding: Story = {
  tags: ["shell"],
  render: () => (
    <div style={{ margin: "-1rem", display: "flex", justifyContent: "flex-end", height: "100dvh" }}>
      <SidePane title="Documents" onClose={() => {}} width={448} padding="none">
        <ul>
          {["Launch plan", "Brief", "Release notes"].map((name) => (
            <li key={name} className="border-b border-misc-divider px-4 py-3">
              {name}
            </li>
          ))}
        </ul>
      </SidePane>
    </div>
  ),
};
