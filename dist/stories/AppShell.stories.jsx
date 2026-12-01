import React, { useRef, useState } from "react";
import AppShell from "../components/appShell";
import SidePane from "../components/sidePane";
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
var meta = {
    title: "Components/AppShell",
    component: AppShell,
    parameters: { layout: "fullscreen" },
};
export default meta;
// The story frame pads its content; the shell is a whole page, so it takes the padding back
var Bleed = function (_a) {
    var children = _a.children;
    return <div style={{ margin: "-1rem" }}>{children}</div>;
};
// The account menu keeps its own state, so the copy in the column and the copy in the phone Drawer
// never open the same Modal twice. Its Log Out Modal leaves focus where Modal puts it back.
function AccountMenu() {
    var _a = useState(null), anchor = _a[0], setAnchor = _a[1];
    var _b = useState(false), open = _b[0], setOpen = _b[1];
    var _c = useState(false), confirming = _c[0], setConfirming = _c[1];
    return (<div id="appshell-account" style={{ marginTop: "auto", paddingTop: "8px" }}>
      <Button size="small" type="tertiary" state={open ? "selected" : "enabled"} label="Dana Lee" decoIcon={<UserImage userHandle="Dana Lee" size={20} decorative/>} aria-label="Dana Lee, account menu" aria-haspopup="menu" aria-expanded={open} onClickButton={function (e) {
            setAnchor(e.currentTarget);
            setOpen(function (o) { return !o; });
        }}/>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus>
        <Menu navigable aria-label="Account" width={200}>
          <MenuItem size="small" iconName="Settings" label="Settings" onClick={function () { return setOpen(false); }}/>
          <Line />
          <MenuItem size="small" iconName="LogOut" label="Log Out" onClick={function () { setOpen(false); setConfirming(true); }}/>
        </Menu>
      </Popover>
      <Modal isOpen={confirming} size="small" title="Log Out" onClose={function () { return setConfirming(false); }} actions={<>
            <Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={function () { return setConfirming(false); }}/>
            <Button size="small" type="primary" state="enabled" label="Log Out" onClickButton={function () { return setConfirming(false); }}/>
          </>}>
        <Paragraph measure="none">You will need to log in again to use Acme on this device.</Paragraph>
      </Modal>
    </div>);
}
function Sidebar(_a) {
    var current = _a.current, onPick = _a.onPick;
    var item = function (label, iconName, count) { return (<MenuItem size="small" iconName={iconName} label={label} isSelected={current === label} aria-current={current === label ? "page" : undefined} 
    // A count is unread items, and the row's name says so
    tag={count ? { label: String(count), variant: "textOnly" } : undefined} aria-label={count ? "".concat(label, ", ").concat(count, " unread") : undefined} onClick={function () { return onPick(label); }}/>); };
    return (<Navigation aria-label="Main">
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
    </Navigation>);
}
var members = ["Dana Lee", "Ben Carter", "Omar Reyes"];
function ShellBox(_a) {
    var _b = _a.initialNav, initialNav = _b === void 0 ? false : _b, _c = _a.initialPane, initialPane = _c === void 0 ? false : _c, _d = _a.resizable, resizable = _d === void 0 ? false : _d;
    var _e = useState(initialNav), navOpen = _e[0], setNavOpen = _e[1];
    var _f = useState("Inbox"), place = _f[0], setPlace = _f[1];
    var _g = useState(initialPane), paneOpen = _g[0], setPaneOpen = _g[1];
    var _h = useState(384), width = _h[0], setWidth = _h[1];
    var _j = useState(null), removing = _j[0], setRemoving = _j[1];
    var _k = useState(null), moreAnchor = _k[0], setMoreAnchor = _k[1];
    var _l = useState(false), moreOpen = _l[0], setMoreOpen = _l[1];
    var pane = useRef(null);
    var membersButton = (<IconButton color="iconOnly" state={paneOpen ? "selected" : "enabled"} size="medium" iconName="Users" ariaLabel="Members" aria-expanded={paneOpen} 
    // Pressed again while open, it brings the pane forward instead of opening a second one
    onClick={function () { var _a; return (paneOpen ? (_a = pane.current) === null || _a === void 0 ? void 0 : _a.focus() : setPaneOpen(true)); }}/>);
    return (<Bleed>
      <AppShell title={place} navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={<Sidebar current={place} onPick={setPlace}/>} pane={paneOpen && (<SidePane ref={pane} title="Members" onClose={function () { return setPaneOpen(false); }} width={resizable ? width : undefined} onWidthChange={resizable ? setWidth : undefined} actions={<>
                  <IconButton color="iconOnly" state="enabled" size="medium" iconName="MoreHorizontal" ariaLabel="More" aria-haspopup="menu" aria-expanded={moreOpen} onClick={function (e) { setMoreAnchor(e.currentTarget); setMoreOpen(function (o) { return !o; }); }}/>
                  <Popover open={moreOpen} anchorEl={moreAnchor} onClose={function () { return setMoreOpen(false); }} returnFocus>
                    <Menu navigable aria-label="Members actions" width={200}>
                      <MenuItem size="small" iconName="UserPlus" label="Invite People" onClick={function () { return setMoreOpen(false); }}/>
                      <MenuItem size="small" iconName="Download" label="Export List" onClick={function () { return setMoreOpen(false); }}/>
                    </Menu>
                  </Popover>
                </>}>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {members.map(function (name) { return (<div key={name} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <UserImage userHandle={name} decorative/>
                    <span style={{ flex: 1 }}>{name}</span>
                    {name !== "Dana Lee" && (<IconButton color="iconOnly" state="enabled" size="small" iconName="UserMinus" ariaLabel={"Remove ".concat(name)} onClick={function () { return setRemoving(name); }}/>)}
                  </div>); })}
              </div>
              <Modal isOpen={removing !== null} size="small" title="Remove Member" onClose={function () { return setRemoving(null); }} actions={<>
                    <Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={function () { return setRemoving(null); }}/>
                    <Button size="small" type="primary" color="danger" state="enabled" label="Remove" onClickButton={function () { return setRemoving(null); }}/>
                  </>}>
                <Paragraph measure="none">{removing} will lose access to Acme.</Paragraph>
              </Modal>
            </SidePane>)}>
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <TitleBar title={place} actions={<>
                <Button size="medium" type="primary" state="enabled" label="New Message" decoIcon="Plus"/>
                {membersButton}
              </>}/>
          <Paragraph tone="secondary">Ben Carter shared the launch plan. Omar Reyes asked for the new screens by Friday.</Paragraph>
          <Paragraph tone="secondary">Pick a place in the sidebar. On a phone the Menu button at the top opens it.</Paragraph>
        </div>
      </AppShell>
    </Bleed>);
}
// Also shot at 375px by tests/stories.spec.ts (the "shell" tag)
export var Default = {
    tags: ["shell"],
    render: function () { return <ShellBox />; },
};
export var WithPane = {
    tags: ["shell"],
    render: function () { return <ShellBox initialPane/>; },
};
// Shot at 375px only (the "phone" tag): the sidebar in its Drawer
export var Phone = {
    tags: ["phone"],
    render: function () { return <ShellBox initialNav/>; },
};
// For tests/interactions.spec.ts only: the phone sidebar, its account menu and Log Out Modal, and a resizable Members pane
export var Probe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <ShellBox resizable/>; },
};
// For tests/interactions.spec.ts only: a disabled item leaves the phone menu open; the item under it closes it
function DisabledChoiceBox() {
    var _a = useState(false), navOpen = _a[0], setNavOpen = _a[1];
    return (<Bleed>
      <AppShell title="Inbox" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={<Navigation aria-label="Main">
            <MenuItem size="small" iconName="Loader" label="Creating…" disabled/>
            <MenuItem size="small" iconName="Globe" label="Website" href="#website" disabled/>
            <MenuItem size="small" iconName="Inbox" label="Inbox" onClick={function () { }}/>
          </Navigation>}>
        <TitleBar title="Inbox"/>
      </AppShell>
    </Bleed>);
}
export var DisabledChoice = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <DisabledChoiceBox />; },
};
