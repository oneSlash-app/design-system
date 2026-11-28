import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Menu from "../components/menu";
import MenuItem from "../components/menuItem";
import Button from "../components/button";
import Popover from "../components/popover";
import Modal from "../components/modal";
import Paragraph from "../components/paragraph";

const meta: Meta<typeof Menu> = {
  title: "Components/Menu",
  component: Menu,
  argTypes: {
    width: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof Menu>;

export const Default: Story = {
  render: (args) => (
    <Menu {...args}>
      <MenuItem label="Profile" iconName="User" />
      <MenuItem label="Settings" iconName="Settings" />
      <MenuItem label="Logout" iconName="LogOut" />
    </Menu>
  ),
  args: {
    width: 200,
  },
};

export const WithSelectedItem: Story = {
  render: (args) => (
    <Menu {...args}>
      <MenuItem label="Dashboard" iconName="Home" />
      <MenuItem label="Projects" iconName="Folder" isSelected />
      <MenuItem label="Team" iconName="Users" />
      <MenuItem label="Settings" iconName="Settings" />
    </Menu>
  ),
  args: {
    width: 200,
  },
};

export const WithTags: Story = {
  render: (args) => (
    <Menu {...args}>
      <MenuItem label="Inbox" iconName="Mail" tag={{ label: "12" }} />
      <MenuItem label="Notifications" iconName="Bell" tag={{ label: "New" }} />
      <MenuItem label="Messages" iconName="MessageSquare" />
    </Menu>
  ),
  args: {
    width: 220,
  },
};

interface NavigableArgs {
  inModal: boolean;
}

// For tests/interactions.spec.ts: a Button opens a navigable Menu in a Popover with returnFocus.
// `inModal` (from the URL, `inModal:!true`) puts the Button in an open Modal. Closed on first render.
function NavigableBox({ inModal }: NavigableArgs) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState("");
  const choose = (label: string) => () => {
    setChosen(label);
    setOpen(false);
  };
  const trigger = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "8px" }}>
      <Button
        size="medium"
        type="secondary"
        state="enabled"
        label="Actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClickButton={(e: { currentTarget: HTMLElement }) => {
          setAnchor(e.currentTarget);
          setOpen(!open);
        }}
      />
      <Paragraph>
        Chosen: <output data-testid="chosen">{chosen}</output>
      </Paragraph>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label="Actions" width={200}>
          <MenuItem size="small" iconName="SmilePlus" label="React" onClick={choose("React")} />
          <MenuItem size="small" iconName="Copy" label="Copy" onClick={choose("Copy")} />
          <MenuItem size="small" iconName="Pencil" label="Edit" onClick={choose("Edit")} />
          <MenuItem size="small" iconName="ClipboardPlus" label="Create Task" onClick={choose("Create Task")} />
          <MenuItem size="small" iconName="Trash2" label="Delete" color="danger" onClick={choose("Delete")} />
        </Menu>
      </Popover>
    </div>
  );
  if (!inModal) return trigger;
  return (
    <Modal isOpen title="Probe Modal" size="small" onClose={() => setChosen("modal closed")}>
      {trigger}
    </Modal>
  );
}

export const Navigable: StoryObj<NavigableArgs> = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  args: { inModal: false },
  render: (args) => <NavigableBox {...args} />,
};
