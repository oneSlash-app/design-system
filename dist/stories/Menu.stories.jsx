import React, { useState } from "react";
import Menu from "../components/menu";
import MenuItem from "../components/menuItem";
import Button from "../components/button";
import Popover from "../components/popover";
import Modal from "../components/modal";
import Paragraph from "../components/paragraph";
var meta = {
    title: "Components/Menu",
    component: Menu,
    argTypes: {
        width: { control: "text" },
    },
};
export default meta;
export var Default = {
    render: function (args) { return (<Menu {...args}>
      <MenuItem label="Profile" iconName="User"/>
      <MenuItem label="Settings" iconName="Settings"/>
      <MenuItem label="Logout" iconName="LogOut"/>
    </Menu>); },
    args: {
        width: 200,
    },
};
export var WithSelectedItem = {
    render: function (args) { return (<Menu {...args}>
      <MenuItem label="Dashboard" iconName="Home"/>
      <MenuItem label="Projects" iconName="Folder" isSelected/>
      <MenuItem label="Team" iconName="Users"/>
      <MenuItem label="Settings" iconName="Settings"/>
    </Menu>); },
    args: {
        width: 200,
    },
};
export var WithTags = {
    render: function (args) { return (<Menu {...args}>
      <MenuItem label="Inbox" iconName="Mail" tag={{ label: "12" }}/>
      <MenuItem label="Notifications" iconName="Bell" tag={{ label: "New" }}/>
      <MenuItem label="Messages" iconName="MessageSquare"/>
    </Menu>); },
    args: {
        width: 220,
    },
};
// For tests/interactions.spec.ts: a Button opens a navigable Menu in a Popover with returnFocus.
// `inModal` (from the URL, `inModal:!true`) puts the Button in an open Modal. Closed on first render.
function NavigableBox(_a) {
    var inModal = _a.inModal;
    var _b = useState(null), anchor = _b[0], setAnchor = _b[1];
    var _c = useState(false), open = _c[0], setOpen = _c[1];
    var _d = useState(""), chosen = _d[0], setChosen = _d[1];
    var choose = function (label) { return function () {
        setChosen(label);
        setOpen(false);
    }; };
    var trigger = (<div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "8px" }}>
      <Button size="medium" type="secondary" state="enabled" label="Actions" aria-haspopup="menu" aria-expanded={open} onClickButton={function (e) {
            setAnchor(e.currentTarget);
            setOpen(!open);
        }}/>
      <Paragraph>
        Chosen: <output data-testid="chosen">{chosen}</output>
      </Paragraph>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus>
        <Menu navigable aria-label="Actions" width={200}>
          <MenuItem size="small" iconName="SmilePlus" label="React" onClick={choose("React")}/>
          <MenuItem size="small" iconName="Copy" label="Copy" onClick={choose("Copy")}/>
          <MenuItem size="small" iconName="Pencil" label="Edit" onClick={choose("Edit")}/>
          <MenuItem size="small" iconName="ClipboardPlus" label="Create Task" onClick={choose("Create Task")}/>
          <MenuItem size="small" iconName="Trash2" label="Delete" color="danger" onClick={choose("Delete")}/>
        </Menu>
      </Popover>
    </div>);
    if (!inModal)
        return trigger;
    return (<Modal isOpen title="Probe Modal" size="small" onClose={function () { return setChosen("modal closed"); }}>
      {trigger}
    </Modal>);
}
export var Navigable = {
    // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
    tags: ["!dev", "!autodocs", "test-only"],
    args: { inModal: false },
    render: function (args) { return <NavigableBox {...args}/>; },
};
