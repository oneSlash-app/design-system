import React, { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Drawer from "../components/drawer";
import Button from "../components/button";
import IconButton from "../components/iconButton";
import Navigation from "../components/navigation";
import MenuItem from "../components/menuItem";
import Paragraph from "../components/paragraph";
import CheckBox from "../components/checkBox";
import Popover from "../components/popover";
import Menu from "../components/menu";
import Line from "../components/line";
import Modal from "../components/modal";
import UserImage from "../components/userImage";

const meta: Meta<typeof Drawer> = {
  title: "Components/Drawer",
  component: Drawer,
  argTypes: {
    side: { control: "select", options: ["start", "end"] },
    size: { control: "select", options: ["small", "medium", "large"] },
  },
};

export default meta;
type Story = StoryObj<typeof Drawer>;

// Open on first render, with the opener behind it, so the snapshot shows the Drawer
const DrawerWrapper = (args: any) => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div>
      <Button size="medium" type="secondary" state="enabled" label="Open Drawer" onClickButton={() => setIsOpen(true)} />
      <Drawer {...args} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        {args.children}
      </Drawer>
    </div>
  );
};

const navigation = (
  <Navigation aria-label="Main">
    <MenuItem label="Home" iconName="Home" isSelected aria-current="page" />
    <MenuItem label="Projects" iconName="Folder" />
    <MenuItem label="Team" iconName="Users" />
    <MenuItem label="Settings" iconName="Settings" />
  </Navigation>
);

const filters = (
  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
    <Paragraph tone="secondary" size="body2" measure="none">Show projects that match every filter.</Paragraph>
    <CheckBox label="Owned by me" checked onChange={() => {}} />
    <CheckBox label="Shared with me" checked={false} onChange={() => {}} />
    <CheckBox label="Archived" checked={false} onChange={() => {}} />
  </div>
);

export const Start: Story = {
  render: (args) => <DrawerWrapper {...args} />,
  args: { title: "Acme", side: "start", children: navigation },
};

export const End: Story = {
  render: (args) => <DrawerWrapper {...args} />,
  args: { title: "Filters", side: "end", children: filters },
};

export const WithActions: Story = {
  render: (args) => <DrawerWrapper {...args} />,
  args: {
    title: "Filters",
    side: "end",
    size: "large",
    children: filters,
    actions: <Button size="small" type="tertiary" state="enabled" label="Reset" />,
  },
};

// Shot at 375px by tests/stories.spec.ts (the "phone" tag): an end Drawer is a bottom sheet there
export const PhoneSheet: Story = {
  tags: ["phone"],
  render: (args) => <DrawerWrapper {...args} />,
  args: {
    title: "Filters",
    side: "end",
    children: filters,
    actions: <Button size="small" type="tertiary" state="enabled" label="Reset" />,
  },
};

// For tests/interactions.spec.ts: a 'Menu' IconButton opens a start Drawer that holds an account
// menu, and its Log Out item asks first in a Modal inside the Drawer, as in the case 'Account menu'.
function DrawerProbeBox() {
  const [navOpen, setNavOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const trigger = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen
  const focusNext = useRef<() => void>();
  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const cancel = () => {
    setConfirming(false);
    focusNext.current = () => trigger.current?.focus();
  };

  return (
    <div>
      <IconButton color="iconOnly" state="enabled" size="medium" iconName="Menu" ariaLabel="Menu" aria-expanded={navOpen} onClick={() => setNavOpen(true)} />
      <Drawer isOpen={navOpen} onClose={() => setNavOpen(false)} aria-label="Navigation" side="start" size="small">
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {navigation}
          <Button
            ref={trigger}
            size="small"
            type="tertiary"
            state={menuOpen ? "selected" : "enabled"}
            label="Dana Lee"
            decoIcon={<UserImage userHandle="Dana Lee" size={20} decorative />}
            aria-label="Dana Lee, account menu"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClickButton={(e: { currentTarget: HTMLElement }) => {
              setAnchor(e.currentTarget);
              setMenuOpen((o) => !o);
            }}
          />
        </div>
        <Popover open={menuOpen} anchorEl={anchor} onClose={() => setMenuOpen(false)} returnFocus>
          <Menu navigable aria-label="Account" width={200}>
            <MenuItem size="small" iconName="Settings" label="Settings" onClick={() => setMenuOpen(false)} />
            <Line />
            <MenuItem size="small" iconName="LogOut" label="Log Out" onClick={() => { setMenuOpen(false); setConfirming(true); }} />
          </Menu>
        </Popover>
        <Modal
          isOpen={confirming}
          size="small"
          title="Log Out"
          onClose={cancel}
          actions={
            <>
              <Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={cancel} />
              <Button size="small" type="primary" state="enabled" label="Log Out" onClickButton={cancel} />
            </>
          }
        >
          <Paragraph measure="none">You will need to log in again to use Acme on this device.</Paragraph>
        </Modal>
      </Drawer>
    </div>
  );
}

export const Probe: Story = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <DrawerProbeBox />,
};
