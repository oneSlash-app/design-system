import React, { useState, useRef } from "react";
import Popover from "../components/popover";
import Button from "../components/button";
import Menu from "../components/menu";
import MenuItem from "../components/menuItem";
var meta = {
    title: "Components/Popover",
    component: Popover,
};
export default meta;
var PopoverWrapper = function () {
    var _a = useState(false), open = _a[0], setOpen = _a[1];
    var buttonRef = useRef(null);
    return (<div style={{ padding: "100px" }}>
      <div ref={buttonRef} style={{ display: "inline-block" }}>
        <Button size="medium" type="primary" state="enabled" label="Open Popover" onClickButton={function () { return setOpen(!open); }}/>
      </div>
      <Popover open={open} anchorEl={buttonRef.current} onClose={function () { return setOpen(false); }}>
        <div style={{ padding: "8px" }}>
          <p>Popover content goes here</p>
        </div>
      </Popover>
    </div>);
};
export var Default = {
    render: function () { return <PopoverWrapper />; },
};
var PopoverWithMenuWrapper = function () {
    var _a = useState(false), open = _a[0], setOpen = _a[1];
    var buttonRef = useRef(null);
    return (<div style={{ padding: "100px" }}>
      <div ref={buttonRef} style={{ display: "inline-block" }}>
        <Button size="medium" type="secondary" state="enabled" label="Actions" onClickButton={function () { return setOpen(!open); }}/>
      </div>
      <Popover open={open} anchorEl={buttonRef.current} onClose={function () { return setOpen(false); }}>
        <Menu width={180}>
          <MenuItem label="Edit" iconName="Edit" onClick={function () { return setOpen(false); }}/>
          <MenuItem label="Duplicate" iconName="Copy" onClick={function () { return setOpen(false); }}/>
          <MenuItem label="Archive" iconName="Archive" onClick={function () { return setOpen(false); }}/>
          <MenuItem label="Delete" iconName="Trash2" onClick={function () { return setOpen(false); }}/>
        </Menu>
      </Popover>
    </div>);
};
export var WithMenu = {
    render: function () { return <PopoverWithMenuWrapper />; },
};
// The caller clears the anchor as it closes: `open` and `anchorEl` change in the same render
var ClearAnchorProbeBox = function () {
    var _a = useState(null), anchor = _a[0], setAnchor = _a[1];
    return (<div style={{ padding: "100px" }}>
      <button type="button" onClick={function (event) { return setAnchor(anchor ? null : event.currentTarget); }}>
        Open probe
      </button>
      <Popover open={anchor !== null} anchorEl={anchor} onClose={function () { return setAnchor(null); }} returnFocus>
        <input aria-label="Inside"/>
      </Popover>
    </div>);
};
export var ClearAnchorProbe = {
    // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <ClearAnchorProbeBox />; },
};
// A Popover is a dialog and takes a name from `aria-label` or `aria-labelledby`. Around a Menu it stays unnamed.
var NamesProbeBox = function (_a) {
    var labelled = _a.labelled;
    var _b = useState(null), anchor = _b[0], setAnchor = _b[1];
    var _c = useState(null), menuAnchor = _c[0], setMenuAnchor = _c[1];
    return (<div style={{ padding: "100px" }}>
      <button type="button" onClick={function (event) { return setAnchor(anchor ? null : event.currentTarget); }}>
        Open named
      </button>
      <button type="button" onClick={function (event) { return setMenuAnchor(menuAnchor ? null : event.currentTarget); }}>
        Open menu
      </button>
      {labelled ? (<Popover open={anchor !== null} anchorEl={anchor} onClose={function () { return setAnchor(null); }} aria-labelledby="names-probe-title">
          <p id="names-probe-title">Details title</p>
        </Popover>) : (<Popover open={anchor !== null} anchorEl={anchor} onClose={function () { return setAnchor(null); }} aria-label="Details">
          <p>Details body</p>
        </Popover>)}
      <Popover open={menuAnchor !== null} anchorEl={menuAnchor} onClose={function () { return setMenuAnchor(null); }}>
        <Menu navigable aria-label="Row actions" width={180}>
          <MenuItem label="Edit" iconName="Edit" onClick={function () { return setMenuAnchor(null); }}/>
        </Menu>
      </Popover>
    </div>);
};
export var NamesProbe = {
    // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <NamesProbeBox />; },
};
export var LabelledByProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <NamesProbeBox labelled/>; },
};
