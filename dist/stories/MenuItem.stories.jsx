import React from "react";
import MenuItem from "../components/menuItem";
import IconButton from "../components/iconButton";
var meta = {
    title: "Components/MenuItem",
    component: MenuItem,
    argTypes: {
        label: { control: "text" },
        iconName: { control: "text" },
        isSelected: { control: "boolean" },
        size: {
            control: "select",
            options: ["tiny", "small", "medium"],
        },
        iconRight: { control: "text" },
    },
};
export default meta;
export var Default = {
    args: {
        label: "Menu Item",
        iconName: "File",
        isSelected: false,
    },
};
export var Selected = {
    args: {
        label: "Selected Item",
        iconName: "Check",
        isSelected: true,
    },
};
export var WithRightIcon = {
    args: {
        label: "Expandable Item",
        iconName: "Folder",
        iconRight: "ChevronRight",
        isSelected: false,
    },
};
export var WithTag = {
    args: {
        label: "Notifications",
        iconName: "Bell",
        tag: { label: "5", iconName: "Star" },
        isSelected: false,
    },
};
export var WithTagColor = {
    args: {
        label: "New Feature",
        iconName: "Sparkles",
        tag: { label: "New", color: "success" },
        isSelected: false,
    },
};
export var WithUserImage = {
    args: {
        label: "John Doe",
        userHandle: "johndoe",
        userImgUrl: "",
        isSelected: false,
    },
};
export var SmallSize = {
    args: {
        label: "Small Menu Item",
        iconName: "Settings",
        size: "small",
        isSelected: false,
    },
};
export var WithRightAction = {
    args: {
        label: "Removable Item",
        iconName: "File",
        isSelected: false,
        rightAction: <IconButton iconName="X" size="small" color="tertiary" state="enabled" onClick={function () { return alert('Remove clicked'); }}/>,
    },
};
export var WithCustomIcon = {
    args: {
        label: "Brand Item",
        icon: (<svg viewBox="0 0 16 16" className="w-4 h-4 fill-current">
        <rect x="2" y="2" width="12" height="12" rx="3"/>
      </svg>),
        size: "small",
        isSelected: false,
    },
};
export var Danger = {
    args: {
        label: "Delete",
        iconName: "Trash2",
        color: "danger",
        isSelected: false,
    },
};
export var SelectedWithTags = {
    render: function () { return (<div style={{ width: 280 }} className="flex flex-col gap-1">
      <MenuItem label="Inbox" iconName="Inbox" isSelected tag={{ label: "3", variant: "textOnly" }}/>
      <MenuItem label="Online" iconName="Users" isSelected tag={{ label: "Live", variant: "dot", color: "success" }}/>
      <MenuItem label="Drafts" iconName="File" tag={{ label: "3", variant: "textOnly" }}/>
      <MenuItem label="Offline" iconName="Users" tag={{ label: "Away", variant: "dot", color: "warning" }}/>
    </div>); },
};
