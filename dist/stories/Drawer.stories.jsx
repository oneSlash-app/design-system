import React, { useEffect, useRef, useState } from "react";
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
var meta = {
    title: "Components/Drawer",
    component: Drawer,
    argTypes: {
        side: { control: "select", options: ["start", "end"] },
        size: { control: "select", options: ["small", "medium", "large"] },
    },
};
export default meta;
// Open on first render, with the opener behind it, so the snapshot shows the Drawer
var DrawerWrapper = function (args) {
    var _a = useState(true), isOpen = _a[0], setIsOpen = _a[1];
    return (<div>
      <Button size="medium" type="secondary" state="enabled" label="Open Drawer" onClickButton={function () { return setIsOpen(true); }}/>
      <Drawer {...args} isOpen={isOpen} onClose={function () { return setIsOpen(false); }}>
        {args.children}
      </Drawer>
    </div>);
};
var navigation = (<Navigation aria-label="Main">
    <MenuItem label="Home" iconName="Home" isSelected aria-current="page"/>
    <MenuItem label="Projects" iconName="Folder"/>
    <MenuItem label="Team" iconName="Users"/>
    <MenuItem label="Settings" iconName="Settings"/>
  </Navigation>);
var filters = (<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
    <Paragraph tone="secondary" size="body2" measure="none">Show projects that match every filter.</Paragraph>
    <CheckBox label="Owned by me" checked onChange={function () { }}/>
    <CheckBox label="Shared with me" checked={false} onChange={function () { }}/>
    <CheckBox label="Archived" checked={false} onChange={function () { }}/>
  </div>);
export var Start = {
    render: function (args) { return <DrawerWrapper {...args}/>; },
    args: { title: "Acme", side: "start", children: navigation },
};
export var End = {
    render: function (args) { return <DrawerWrapper {...args}/>; },
    args: { title: "Filters", side: "end", children: filters },
};
export var WithActions = {
    render: function (args) { return <DrawerWrapper {...args}/>; },
    args: {
        title: "Filters",
        side: "end",
        size: "large",
        children: filters,
        actions: <Button size="small" type="tertiary" state="enabled" label="Reset"/>,
    },
};
// Shot at 375px by tests/stories.spec.ts (the "phone" tag): an end Drawer is a bottom sheet there
export var PhoneSheet = {
    tags: ["phone"],
    render: function (args) { return <DrawerWrapper {...args}/>; },
    args: {
        title: "Filters",
        side: "end",
        children: filters,
        actions: <Button size="small" type="tertiary" state="enabled" label="Reset"/>,
    },
};
// For tests/interactions.spec.ts: a 'Menu' IconButton opens a start Drawer that holds an account
// menu, and its Log Out item asks first in a Modal inside the Drawer, as in the case 'Account menu'.
function DrawerProbeBox() {
    var _a = useState(false), navOpen = _a[0], setNavOpen = _a[1];
    var _b = useState(null), anchor = _b[0], setAnchor = _b[1];
    var _c = useState(false), menuOpen = _c[0], setMenuOpen = _c[1];
    var _d = useState(false), confirming = _d[0], setConfirming = _d[1];
    var trigger = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen
    var focusNext = useRef();
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var cancel = function () {
        setConfirming(false);
        focusNext.current = function () { var _a; return (_a = trigger.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    };
    return (<div>
      <IconButton color="iconOnly" state="enabled" size="medium" iconName="Menu" ariaLabel="Menu" aria-expanded={navOpen} onClick={function () { return setNavOpen(true); }}/>
      <Drawer isOpen={navOpen} onClose={function () { return setNavOpen(false); }} aria-label="Navigation" side="start" size="small">
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {navigation}
          <Button ref={trigger} size="small" type="tertiary" state={menuOpen ? "selected" : "enabled"} label="Dana Lee" decoIcon={<UserImage userHandle="Dana Lee" size={20} decorative/>} aria-label="Dana Lee, account menu" aria-haspopup="menu" aria-expanded={menuOpen} onClickButton={function (e) {
            setAnchor(e.currentTarget);
            setMenuOpen(function (o) { return !o; });
        }}/>
        </div>
        <Popover open={menuOpen} anchorEl={anchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
          <Menu navigable aria-label="Account" width={200}>
            <MenuItem size="small" iconName="Settings" label="Settings" onClick={function () { return setMenuOpen(false); }}/>
            <Line />
            <MenuItem size="small" iconName="LogOut" label="Log Out" onClick={function () { setMenuOpen(false); setConfirming(true); }}/>
          </Menu>
        </Popover>
        <Modal isOpen={confirming} size="small" title="Log Out" onClose={cancel} actions={<>
              <Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={cancel}/>
              <Button size="small" type="primary" state="enabled" label="Log Out" onClickButton={cancel}/>
            </>}>
          <Paragraph measure="none">You will need to log in again to use Acme on this device.</Paragraph>
        </Modal>
      </Drawer>
    </div>);
}
export var Probe = {
    // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <DrawerProbeBox />; },
};
