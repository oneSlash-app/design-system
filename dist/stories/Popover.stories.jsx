import React, { useState, useRef } from "react";
import Popover from "../components/popover";
import Button from "../components/button";
import Menu from "../components/menu";
import MenuItem from "../components/menuItem";
import TextField from "../components/textField";
import Modal from "../components/modal";
import RadioGroup from "../components/radioGroup";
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
// `anchorEl` can be a VirtualAnchor instead of an element: here the saved Range of a text selection, so a
// Quote button sits under the selected words. The anchor is held in state, so it stays one object.
var SelectionQuoteBox = function () {
    var _a = useState(null), anchor = _a[0], setAnchor = _a[1];
    var _b = useState(""), quote = _b[0], setQuote = _b[1];
    var textRef = useRef(null);
    var readSelection = function () {
        var selection = window.getSelection();
        var body = textRef.current;
        if (!selection || selection.isCollapsed || !body || !body.contains(selection.anchorNode))
            return;
        var range = selection.getRangeAt(0).cloneRange();
        setAnchor({ getBoundingClientRect: function () { return range.getBoundingClientRect(); }, contextElement: body });
    };
    return (<div style={{ padding: "100px" }}>
      <p ref={textRef} className="text-body1 text-fg-primary" onMouseUp={readSelection} onKeyUp={readSelection}>
        Select some of these words. Acme ships the new home page on Friday.
      </p>
      {quote && <p className="text-body2 text-fg-secondary">Quoted: {quote}</p>}
      <Popover open={anchor !== null} anchorEl={anchor} onClose={function () { return setAnchor(null); }} aria-label="Selected text">
        {/* preventDefault on mousedown keeps the selection while the button is pressed */}
        <div onMouseDown={function (event) { return event.preventDefault(); }}>
          <Button size="small" type="textOnly" state="enabled" label="Quote" onClickButton={function () {
            var _a, _b;
            setQuote((_b = (_a = window.getSelection()) === null || _a === void 0 ? void 0 : _a.toString()) !== null && _b !== void 0 ? _b : "");
            setAnchor(null);
        }}/>
        </div>
      </Popover>
    </div>);
};
export var VirtualAnchorOnSelection = {
    render: function () { return <SelectionQuoteBox />; },
};
// `tabWithin` with `returnFocus`: Tab moves through the form, and only leaving it at either end closes it
var TabWithinForm = function () {
    var _a = useState(null), anchor = _a[0], setAnchor = _a[1];
    var _b = useState(""), title = _b[0], setTitle = _b[1];
    return (<div style={{ padding: "100px" }}>
      <Button size="medium" type="secondary" state="enabled" label="Create Task" aria-haspopup="dialog" aria-expanded={anchor !== null} onClickButton={function (event) { return setAnchor(anchor ? null : event.currentTarget); }}/>
      <Popover open={anchor !== null} anchorEl={anchor} onClose={function () { return setAnchor(null); }} returnFocus tabWithin aria-label="Create task">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "240px" }}>
          <TextField id="tab-within-title" label="Title" value={title} onChange={function (event) { return setTitle(event.target.value); }} autoFocus/>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
            <Button size="small" type="textOnly" state="enabled" label="Cancel" onClickButton={function () { return setAnchor(null); }}/>
            <Button size="small" type="primary" state="enabled" label="Create" onClickButton={function () { return setAnchor(null); }}/>
          </div>
        </div>
      </Popover>
    </div>);
};
export var TabWithin = {
    render: function () { return <TabWithinForm />; },
};
// A virtual anchor and a `tabWithin` form inside a Modal: Escape closes only the Popover, and the Modal's
// Tab trap does not take focus from it
var InModalProbeBox = function () {
    var _a = useState(null), anchor = _a[0], setAnchor = _a[1];
    return (<>
      <Modal isOpen title="Probe" onClose={function () { }}>
        <button type="button" onClick={function (event) {
            var button = event.currentTarget;
            setAnchor({ getBoundingClientRect: function () { return button.getBoundingClientRect(); }, contextElement: button });
        }}>
          Open virtual
        </button>
        <TabWithinForm />
      </Modal>
      <Popover open={anchor !== null} anchorEl={anchor} onClose={function () { return setAnchor(null); }} aria-label="Virtual">
        <button type="button">Inside virtual</button>
      </Popover>
    </>);
};
export var InModalProbe = {
    // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <InModalProbeBox />; },
};
// Controls whose tab order a plain selector gets wrong: radio groups, a summary and editable text
var TabWithinControlsBox = function () {
    var _a = useState(null), anchor = _a[0], setAnchor = _a[1];
    var _b = useState("medium"), priority = _b[0], setPriority = _b[1];
    var _c = useState(""), owner = _c[0], setOwner = _c[1];
    return (<div style={{ padding: "40px" }}>
      <button type="button" onClick={function (event) { return setAnchor(event.currentTarget); }}>
        Open controls
      </button>
      <Popover open={anchor !== null} anchorEl={anchor} onClose={function () { return setAnchor(null); }} returnFocus tabWithin aria-label="Controls">
        <button type="button">Before</button>
        <RadioGroup aria-label="Priority" options={[
            { label: "Low", value: "low" },
            { label: "Medium", value: "medium" },
            { label: "High", value: "high" },
        ]} selectedValue={priority} onChange={setPriority}/>
        <details>
          <summary>More</summary>
          <button type="button">Hidden until open</button>
        </details>
        {/* Tab skips these two, so tabWithin must too */}
        <div ref={function (element) { return element === null || element === void 0 ? void 0 : element.setAttribute("inert", ""); }}>
          <button type="button">Inert</button>
        </div>
        <div style={{ contentVisibility: "hidden" }}>
          <button type="button">Not drawn</button>
        </div>
        <div contentEditable suppressContentEditableWarning role="textbox" aria-label="Notes">
          Notes
        </div>
        <RadioGroup aria-label="Owner" options={[
            { label: "Ann", value: "ann" },
            { label: "Ben", value: "ben" },
        ]} selectedValue={owner} onChange={setOwner}/>
      </Popover>
    </div>);
};
export var TabWithinControlsProbe = {
    // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <TabWithinControlsBox />; },
};
