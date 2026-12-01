import React, { useState, useRef } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Popover, { type VirtualAnchor } from "../components/popover";
import Button from "../components/button";
import Menu from "../components/menu";
import MenuItem from "../components/menuItem";
import TextField from "../components/textField";
import Modal from "../components/modal";
import RadioGroup from "../components/radioGroup";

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

// `anchorEl` can be a VirtualAnchor instead of an element: here the saved Range of a text selection, so a
// Quote button sits under the selected words. The anchor is held in state, so it stays one object.
const SelectionQuoteBox = () => {
  const [anchor, setAnchor] = useState<VirtualAnchor | null>(null);
  const [quote, setQuote] = useState("");
  const textRef = useRef<HTMLParagraphElement>(null);

  const readSelection = () => {
    const selection = window.getSelection();
    const body = textRef.current;
    if (!selection || selection.isCollapsed || !body || !body.contains(selection.anchorNode)) return;
    const range = selection.getRangeAt(0).cloneRange();
    setAnchor({ getBoundingClientRect: () => range.getBoundingClientRect(), contextElement: body });
  };

  return (
    <div style={{ padding: "100px" }}>
      <p ref={textRef} className="text-body1 text-fg-primary" onMouseUp={readSelection} onKeyUp={readSelection}>
        Select some of these words. Acme ships the new home page on Friday.
      </p>
      {quote && <p className="text-body2 text-fg-secondary">Quoted: {quote}</p>}
      <Popover open={anchor !== null} anchorEl={anchor} onClose={() => setAnchor(null)} aria-label="Selected text">
        {/* preventDefault on mousedown keeps the selection while the button is pressed */}
        <div onMouseDown={(event) => event.preventDefault()}>
          <Button
            size="small"
            type="textOnly"
            state="enabled"
            label="Quote"
            onClickButton={() => {
              setQuote(window.getSelection()?.toString() ?? "");
              setAnchor(null);
            }}
          />
        </div>
      </Popover>
    </div>
  );
};

export const VirtualAnchorOnSelection: Story = {
  render: () => <SelectionQuoteBox />,
};

// `tabWithin` with `returnFocus`: Tab moves through the form, and only leaving it at either end closes it
const TabWithinForm = () => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [title, setTitle] = useState("");
  return (
    <div style={{ padding: "100px" }}>
      <Button
        size="medium"
        type="secondary"
        state="enabled"
        label="Create Task"
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        onClickButton={(event: React.MouseEvent<HTMLElement>) => setAnchor(anchor ? null : event.currentTarget)}
      />
      <Popover open={anchor !== null} anchorEl={anchor} onClose={() => setAnchor(null)} returnFocus tabWithin aria-label="Create task">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "240px" }}>
          <TextField id="tab-within-title" label="Title" value={title} onChange={(event) => setTitle(event.target.value)} autoFocus />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
            <Button size="small" type="textOnly" state="enabled" label="Cancel" onClickButton={() => setAnchor(null)} />
            <Button size="small" type="primary" state="enabled" label="Create" onClickButton={() => setAnchor(null)} />
          </div>
        </div>
      </Popover>
    </div>
  );
};

export const TabWithin: Story = {
  render: () => <TabWithinForm />,
};

// A virtual anchor and a `tabWithin` form inside a Modal: Escape closes only the Popover, and the Modal's
// Tab trap does not take focus from it
const InModalProbeBox = () => {
  const [anchor, setAnchor] = useState<VirtualAnchor | null>(null);
  return (
    <>
      <Modal isOpen title="Probe" onClose={() => {}}>
        <button
          type="button"
          onClick={(event) => {
            const button = event.currentTarget;
            setAnchor({ getBoundingClientRect: () => button.getBoundingClientRect(), contextElement: button });
          }}
        >
          Open virtual
        </button>
        <TabWithinForm />
      </Modal>
      <Popover open={anchor !== null} anchorEl={anchor} onClose={() => setAnchor(null)} aria-label="Virtual">
        <button type="button">Inside virtual</button>
      </Popover>
    </>
  );
};

export const InModalProbe: Story = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <InModalProbeBox />,
};

// Controls whose tab order a plain selector gets wrong: radio groups, a summary and editable text
const TabWithinControlsBox = () => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [priority, setPriority] = useState("medium");
  const [owner, setOwner] = useState("");
  return (
    <div style={{ padding: "40px" }}>
      <button type="button" onClick={(event) => setAnchor(event.currentTarget)}>
        Open controls
      </button>
      <Popover open={anchor !== null} anchorEl={anchor} onClose={() => setAnchor(null)} returnFocus tabWithin aria-label="Controls">
        <button type="button">Before</button>
        <RadioGroup
          aria-label="Priority"
          options={[
            { label: "Low", value: "low" },
            { label: "Medium", value: "medium" },
            { label: "High", value: "high" },
          ]}
          selectedValue={priority}
          onChange={setPriority}
        />
        <details>
          <summary>More</summary>
          <button type="button">Hidden until open</button>
        </details>
        {/* Tab skips these two, so tabWithin must too */}
        <div ref={(element) => element?.setAttribute("inert", "")}>
          <button type="button">Inert</button>
        </div>
        <div style={{ contentVisibility: "hidden" }}>
          <button type="button">Not drawn</button>
        </div>
        <div contentEditable suppressContentEditableWarning role="textbox" aria-label="Notes">
          Notes
        </div>
        <RadioGroup
          aria-label="Owner"
          options={[
            { label: "Ann", value: "ann" },
            { label: "Ben", value: "ben" },
          ]}
          selectedValue={owner}
          onChange={setOwner}
        />
      </Popover>
    </div>
  );
};

export const TabWithinControlsProbe: Story = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <TabWithinControlsBox />,
};
