import React, { useState, useRef } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Popover from "../components/popover";
import Button from "../components/button";
import Menu from "../components/menu";
import MenuItem from "../components/menuItem";

const meta: Meta<typeof Popover> = {
  title: "Components/Popover",
  component: Popover,
};

export default meta;
type Story = StoryObj<typeof Popover>;

const PopoverWrapper = () => {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLDivElement>(null);

  return (
    <div style={{ padding: "100px" }}>
      <div ref={buttonRef} style={{ display: "inline-block" }}>
        <Button
          size="medium"
          type="primary"
          state="enabled"
          label="Open Popover"
          onClickButton={() => setOpen(!open)}
        />
      </div>
      <Popover
        open={open}
        anchorEl={buttonRef.current}
        onClose={() => setOpen(false)}
      >
        <div style={{ padding: "8px" }}>
          <p>Popover content goes here</p>
        </div>
      </Popover>
    </div>
  );
};

export const Default: Story = {
  render: () => <PopoverWrapper />,
};

const PopoverWithMenuWrapper = () => {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLDivElement>(null);

  return (
    <div style={{ padding: "100px" }}>
      <div ref={buttonRef} style={{ display: "inline-block" }}>
        <Button
          size="medium"
          type="secondary"
          state="enabled"
          label="Actions"
          onClickButton={() => setOpen(!open)}
        />
      </div>
      <Popover
        open={open}
        anchorEl={buttonRef.current}
        onClose={() => setOpen(false)}
      >
        <Menu width={180}>
          <MenuItem label="Edit" iconName="Edit" onClick={() => setOpen(false)} />
          <MenuItem label="Duplicate" iconName="Copy" onClick={() => setOpen(false)} />
          <MenuItem label="Archive" iconName="Archive" onClick={() => setOpen(false)} />
          <MenuItem label="Delete" iconName="Trash2" onClick={() => setOpen(false)} />
        </Menu>
      </Popover>
    </div>
  );
};

export const WithMenu: Story = {
  render: () => <PopoverWithMenuWrapper />,
};

// The caller clears the anchor as it closes: `open` and `anchorEl` change in the same render
const ClearAnchorProbeBox = () => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <div style={{ padding: "100px" }}>
      <button type="button" onClick={(event) => setAnchor(anchor ? null : event.currentTarget)}>
        Open probe
      </button>
      <Popover open={anchor !== null} anchorEl={anchor} onClose={() => setAnchor(null)} returnFocus>
        <input aria-label="Inside" />
      </Popover>
    </div>
  );
};

export const ClearAnchorProbe: Story = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <ClearAnchorProbeBox />,
};

// A Popover is a dialog and takes a name from `aria-label` or `aria-labelledby`. Around a Menu it stays unnamed.
const NamesProbeBox = ({ labelled }: { labelled?: boolean }) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  return (
    <div style={{ padding: "100px" }}>
      <button type="button" onClick={(event) => setAnchor(anchor ? null : event.currentTarget)}>
        Open named
      </button>
      <button type="button" onClick={(event) => setMenuAnchor(menuAnchor ? null : event.currentTarget)}>
        Open menu
      </button>
      {labelled ? (
        <Popover open={anchor !== null} anchorEl={anchor} onClose={() => setAnchor(null)} aria-labelledby="names-probe-title">
          <p id="names-probe-title">Details title</p>
        </Popover>
      ) : (
        <Popover open={anchor !== null} anchorEl={anchor} onClose={() => setAnchor(null)} aria-label="Details">
          <p>Details body</p>
        </Popover>
      )}
      <Popover open={menuAnchor !== null} anchorEl={menuAnchor} onClose={() => setMenuAnchor(null)}>
        <Menu navigable aria-label="Row actions" width={180}>
          <MenuItem label="Edit" iconName="Edit" onClick={() => setMenuAnchor(null)} />
        </Menu>
      </Popover>
    </div>
  );
};

export const NamesProbe: Story = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <NamesProbeBox />,
};

export const LabelledByProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <NamesProbeBox labelled />,
};
