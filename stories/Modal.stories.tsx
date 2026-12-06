import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Modal from "../components/modal";
import Button from "../components/button";
import Select from "../components/select";
import TextField from "../components/textField";

const meta: Meta<typeof Modal> = {
  title: "Components/Modal",
  component: Modal,
  argTypes: {
    title: { control: "text" },
    size: {
      control: "select",
      options: ["small", "medium", "large"],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Modal>;

const ModalWrapper = (args: any) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div>
      <Button
        size="medium"
        type="primary"
        state="enabled"
        label="Open Modal"
        onClickButton={() => setIsOpen(true)}
      />
      <Modal {...args} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        {args.children}
      </Modal>
    </div>
  );
};

export const Default: Story = {
  render: (args) => <ModalWrapper {...args} />,
  args: {
    title: "Modal Title",
    children: "This is the modal content. You can put any content here.",
    size: "medium",
    actions: (
      <div style={{ display: "flex", gap: "8px" }}>
        <Button size="medium" type="tertiary" state="enabled" label="Cancel" />
        <Button size="medium" type="primary" state="enabled" label="Confirm" />
      </div>
    ),
  },
};

export const Large: Story = {
  render: (args) => <ModalWrapper {...args} />,
  args: {
    title: "Large Modal",
    children: "This is a larger modal for more complex content.",
    size: "large",
  },
};

export const NoTitle: Story = {
  render: (args) => <ModalWrapper {...args} />,
  args: {
    children: "Modal without a title. Content goes directly here.",
    size: "medium",
  },
};

export const WithActions: Story = {
  render: (args) => <ModalWrapper {...args} />,
  args: {
    title: "Confirm Action",
    children: "Are you sure you want to proceed with this action?",
    size: "medium",
    actions: (
      <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", width: "100%" }}>
        <Button size="medium" type="tertiary" state="enabled" label="Cancel" />
        <Button size="medium" type="primary" state="enabled" label="Delete" />
      </div>
    ),
  },
};

const longContent = (
  <div>
    {Array.from({ length: 30 }, (_, i) => (
      <p key={i}>
        This is paragraph {i + 1}. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
        Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
      </p>
    ))}
  </div>
);

export const LongContent: Story = {
  render: (args) => <ModalWrapper {...args} />,
  args: {
    title: "Scrollable Modal",
    children: longContent,
    size: "medium",
  },
};

// Open on first render: with initialFocus="body" the cursor starts in the field, not on Cancel.
const FocusInBodyModal = (args: any) => {
  const [name, setName] = useState("");
  return (
    <Modal {...args} isOpen onClose={() => {}}>
      <TextField id="focus-in-body-name" label="Project name" value={name} onChange={(e) => setName(e.target.value)} />
    </Modal>
  );
};

export const FocusInBody: Story = {
  render: (args) => <FocusInBodyModal {...args} />,
  args: {
    title: "New Project",
    size: "small",
    initialFocus: "body",
    actions: (
      <div style={{ display: "flex", gap: "8px" }}>
        <Button size="medium" type="tertiary" state="enabled" label="Cancel" />
        <Button size="medium" type="primary" state="enabled" label="Create" />
      </div>
    ),
  },
};

// Open on first render with the list closed; Escape closes an open list first, then the Modal.
const WithSelectModal = (args: any) => {
  const [isOpen, setIsOpen] = useState(true);
  const [category, setCategory] = useState("");
  return (
    <Modal {...args} isOpen={isOpen} onClose={() => setIsOpen(false)}>
      <Select
        aria-label="Category"
        placeholder="Select a category"
        value={category}
        onChange={(v) => setCategory(v as string)}
        options={[
          { value: "work", label: "Work" },
          { value: "personal", label: "Personal" },
        ]}
      />
    </Modal>
  );
};

export const WithSelect: Story = {
  render: (args) => <WithSelectModal {...args} />,
  args: { title: "Move Project", size: "small" },
};

// A row whose Delete opens a confirm; confirming removes the row, and with it the opener
const RemovedOpenerProbeBox = ({ withReturnFocus }: { withReturnFocus?: boolean }) => {
  const [rows, setRows] = useState(["Alpha", "Beta"]);
  const [deleting, setDeleting] = useState<string | null>(null);
  const heading = React.useRef<HTMLHeadingElement>(null);
  return (
    <div style={{ padding: "24px" }}>
      <h2 ref={heading} tabIndex={-1}>Rows</h2>
      {rows.map((row) => (
        <div key={row}>
          {row}{" "}
          <button type="button" onClick={() => setDeleting(row)}>{`Delete ${row}`}</button>
        </div>
      ))}
      <Modal
        isOpen={deleting !== null}
        size="small"
        title="Delete Row"
        onClose={() => setDeleting(null)}
        returnFocus={withReturnFocus ? () => heading.current : undefined}
      >
        <button type="button" onClick={() => { setRows(rows.filter((r) => r !== deleting)); setDeleting(null); }}>
          Delete
        </button>
      </Modal>
    </div>
  );
};

export const RemovedOpenerProbe: Story = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <RemovedOpenerProbeBox />,
};

export const RemovedOpenerReturnFocusProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <RemovedOpenerProbeBox withReturnFocus />,
};

// Open on first render: the field and its count sit in `top` and stay put while the list scrolls under them.
const WithTopModal = () => {
  const [query, setQuery] = useState("");
  return (
    <Modal
      isOpen
      onClose={() => {}}
      title="Keyboard Shortcuts"
      size="small"
      initialFocus="body"
      actions={<Button size="small" type="tertiary" state="enabled" label="Close" />}
      top={
        <TextField id="modal-top-search" type="search" size="small" aria-label="Search shortcuts" placeholder="Search by action or key" value={query} onChange={(e) => setQuery(e.target.value)} />
      }
    >
      {Array.from({ length: 30 }, (_, i) => (
        <p key={i}>Shortcut {i + 1}</p>
      ))}
    </Modal>
  );
};

export const WithTop: Story = {
  render: () => <WithTopModal />,
};
