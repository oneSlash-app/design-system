import React, { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import AppShell from "../components/appShell";
import SidePane, { type SidePaneHandle } from "../components/sidePane";
import TitleBar from "../components/titleBar";
import Navigation, { NavigationGroup } from "../components/navigation";
import MenuItem from "../components/menuItem";
import Button from "../components/button";
import IconButton from "../components/iconButton";
import Paragraph from "../components/paragraph";
import Popover from "../components/popover";
import Menu from "../components/menu";
import Line from "../components/line";
import Modal from "../components/modal";
import UserImage from "../components/userImage";

const meta: Meta<typeof AppShell> = {
  title: "Components/AppShell",
  component: AppShell,
  parameters: { layout: "fullscreen" },
};

export default meta;

// The story frame pads its content; the shell is a whole page, so it takes the padding back
const Bleed = ({ children }: { children: React.ReactNode }) => <div style={{ margin: "-1rem" }}>{children}</div>;

// The account menu keeps its own state, so the copy in the column and the copy in the phone Drawer
// never open the same Modal twice. Its Log Out Modal leaves focus where Modal puts it back.
function AccountMenu() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  return (
    <div id="appshell-account" style={{ marginTop: "auto", paddingTop: "8px" }}>
      <Button
        size="small"
        type="tertiary"
        state={open ? "selected" : "enabled"}
        label="Dana Lee"
        decoIcon={<UserImage userHandle="Dana Lee" size={20} decorative />}
        aria-label="Dana Lee, account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClickButton={(e: { currentTarget: HTMLElement }) => {
          setAnchor(e.currentTarget);
          setOpen((o) => !o);
        }}
      />
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label="Account" width={200}>
          <MenuItem size="small" iconName="Settings" label="Settings" onClick={() => setOpen(false)} />
          <Line />
          <MenuItem size="small" iconName="LogOut" label="Log Out" onClick={() => { setOpen(false); setConfirming(true); }} />
        </Menu>
      </Popover>
      <Modal
        isOpen={confirming}
        size="small"
        title="Log Out"
        onClose={() => setConfirming(false)}
        actions={
          <>
            <Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={() => setConfirming(false)} />
            <Button size="small" type="primary" state="enabled" label="Log Out" onClickButton={() => setConfirming(false)} />
          </>
        }
      >
        <Paragraph measure="none">You will need to log in again to use Acme on this device.</Paragraph>
      </Modal>
    </div>
  );
}

function Sidebar({ current, onPick }: { current: string; onPick: (place: string) => void }) {
  const item = (label: string, iconName: string, count?: number) => (
    <MenuItem
      size="small"
      iconName={iconName}
      label={label}
      isSelected={current === label}
      aria-current={current === label ? "page" : undefined}
      // A count is unread items, and the row's name says so
      tag={count ? { label: String(count), variant: "textOnly" } : undefined}
      aria-label={count ? `${label}, ${count} unread` : undefined}
      onClick={() => onPick(label)}
    />
  );
  return (
    <Navigation aria-label="Main">
      <NavigationGroup label="Mail">
        {item("Inbox", "Inbox")}
        {item("Mentions", "AtSign", 3)}
        {item("Sent", "Send")}
      </NavigationGroup>
      <NavigationGroup label="Projects">
        {item("Website", "Globe", 12)}
        {item("Mobile App", "Smartphone")}
      </NavigationGroup>
      <AccountMenu />
    </Navigation>
  );
}

const members = ["Dana Lee", "Ben Carter", "Omar Reyes"];

function ShellBox({ initialNav = false, initialPane = false, resizable = false }: { initialNav?: boolean; initialPane?: boolean; resizable?: boolean }) {
  const [navOpen, setNavOpen] = useState(initialNav);
  const [place, setPlace] = useState("Inbox");
  const [paneOpen, setPaneOpen] = useState(initialPane);
  const [width, setWidth] = useState(384);
  const [removing, setRemoving] = useState<string | null>(null);
  const [moreAnchor, setMoreAnchor] = useState<HTMLElement | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const pane = useRef<SidePaneHandle>(null);

  const membersButton = (
    <IconButton
      color="iconOnly"
      state={paneOpen ? "selected" : "enabled"}
      size="medium"
      iconName="Users"
      ariaLabel="Members"
      aria-expanded={paneOpen}
      // Pressed again while open, it brings the pane forward instead of opening a second one
      onClick={() => (paneOpen ? pane.current?.focus() : setPaneOpen(true))}
    />
  );

  return (
    <Bleed>
      <AppShell
        title={place}
        navOpen={navOpen}
        onNavOpenChange={setNavOpen}
        sidebar={<Sidebar current={place} onPick={setPlace} />}
        pane={
          paneOpen && (
            <SidePane
              ref={pane}
              title="Members"
              onClose={() => setPaneOpen(false)}
              width={resizable ? width : undefined}
              onWidthChange={resizable ? setWidth : undefined}
              actions={
                <>
                  <IconButton color="iconOnly" state="enabled" size="medium" iconName="MoreHorizontal" ariaLabel="More" aria-haspopup="menu" aria-expanded={moreOpen} onClick={(e: React.MouseEvent<HTMLElement>) => { setMoreAnchor(e.currentTarget); setMoreOpen((o) => !o); }} />
                  <Popover open={moreOpen} anchorEl={moreAnchor} onClose={() => setMoreOpen(false)} returnFocus>
                    <Menu navigable aria-label="Members actions" width={200}>
                      <MenuItem size="small" iconName="UserPlus" label="Invite People" onClick={() => setMoreOpen(false)} />
                      <MenuItem size="small" iconName="Download" label="Export List" onClick={() => setMoreOpen(false)} />
                    </Menu>
                  </Popover>
                </>
              }
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {members.map((name) => (
                  <div key={name} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <UserImage userHandle={name} decorative />
                    <span style={{ flex: 1 }}>{name}</span>
                    {name !== "Dana Lee" && (
                      <IconButton color="iconOnly" state="enabled" size="small" iconName="UserMinus" ariaLabel={`Remove ${name}`} onClick={() => setRemoving(name)} />
                    )}
                  </div>
                ))}
              </div>
              <Modal
                isOpen={removing !== null}
                size="small"
                title="Remove Member"
                onClose={() => setRemoving(null)}
                actions={
                  <>
                    <Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={() => setRemoving(null)} />
                    <Button size="small" type="primary" color="danger" state="enabled" label="Remove" onClickButton={() => setRemoving(null)} />
                  </>
                }
              >
                <Paragraph measure="none">{removing} will lose access to Acme.</Paragraph>
              </Modal>
            </SidePane>
          )
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <TitleBar
            title={place}
            actions={
              <>
                <Button size="medium" type="primary" state="enabled" label="New Message" decoIcon="Plus" />
                {membersButton}
              </>
            }
          />
          <Paragraph tone="secondary">Ben Carter shared the launch plan. Omar Reyes asked for the new screens by Friday.</Paragraph>
          <Paragraph tone="secondary">Pick a place in the sidebar. On a phone the Menu button at the top opens it.</Paragraph>
        </div>
      </AppShell>
    </Bleed>
  );
}

type Story = StoryObj<typeof ShellBox>;

// Also shot at 375px by tests/stories.spec.ts (the "shell" tag)
export const Default: Story = {
  tags: ["shell"],
  render: () => <ShellBox />,
};

export const WithPane: Story = {
  tags: ["shell"],
  render: () => <ShellBox initialPane />,
};

// Shot at 375px only (the "phone" tag): the sidebar in its Drawer
export const Phone: Story = {
  tags: ["phone"],
  render: () => <ShellBox initialNav />,
};

// For tests/interactions.spec.ts only: the phone sidebar, its account menu and Log Out Modal, and a resizable Members pane
export const Probe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <ShellBox resizable />,
};

// For tests/interactions.spec.ts only: a disabled item leaves the phone menu open; the item under it closes it
function DisabledChoiceBox() {
  const [navOpen, setNavOpen] = useState(false);
  return (
    <Bleed>
      <AppShell
        title="Inbox"
        navOpen={navOpen}
        onNavOpenChange={setNavOpen}
        sidebar={
          <Navigation aria-label="Main">
            <MenuItem size="small" iconName="Loader" label="Creating…" disabled />
            <MenuItem size="small" iconName="Globe" label="Website" href="#website" disabled />
            <MenuItem size="small" iconName="Inbox" label="Inbox" onClick={() => {}} />
          </Navigation>
        }
      >
        <TitleBar title="Inbox" />
      </AppShell>
    </Bleed>
  );
}

export const DisabledChoice: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <DisabledChoiceBox />,
};
