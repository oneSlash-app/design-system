import React, { useState } from "react";
import Modal from "../components/modal";
import Button from "../components/button";
import Select from "../components/select";
import TextField from "../components/textField";
var meta = {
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
var ModalWrapper = function (args) {
    var _a = useState(false), isOpen = _a[0], setIsOpen = _a[1];
    return (<div>
      <Button size="medium" type="primary" state="enabled" label="Open Modal" onClickButton={function () { return setIsOpen(true); }}/>
      <Modal {...args} isOpen={isOpen} onClose={function () { return setIsOpen(false); }}>
        {args.children}
      </Modal>
    </div>);
};
export var Default = {
    render: function (args) { return <ModalWrapper {...args}/>; },
    args: {
        title: "Modal Title",
        children: "This is the modal content. You can put any content here.",
        size: "medium",
        actions: (<div style={{ display: "flex", gap: "8px" }}>
        <Button size="medium" type="tertiary" state="enabled" label="Cancel"/>
        <Button size="medium" type="primary" state="enabled" label="Confirm"/>
      </div>),
    },
};
export var Large = {
    render: function (args) { return <ModalWrapper {...args}/>; },
    args: {
        title: "Large Modal",
        children: "This is a larger modal for more complex content.",
        size: "large",
    },
};
export var NoTitle = {
    render: function (args) { return <ModalWrapper {...args}/>; },
    args: {
        children: "Modal without a title. Content goes directly here.",
        size: "medium",
    },
};
export var WithActions = {
    render: function (args) { return <ModalWrapper {...args}/>; },
    args: {
        title: "Confirm Action",
        children: "Are you sure you want to proceed with this action?",
        size: "medium",
        actions: (<div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", width: "100%" }}>
        <Button size="medium" type="tertiary" state="enabled" label="Cancel"/>
        <Button size="medium" type="primary" state="enabled" label="Delete"/>
      </div>),
    },
};
var longContent = (<div>
    {Array.from({ length: 30 }, function (_, i) { return (<p key={i}>
        This is paragraph {i + 1}. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
        Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
      </p>); })}
  </div>);
export var LongContent = {
    render: function (args) { return <ModalWrapper {...args}/>; },
    args: {
        title: "Scrollable Modal",
        children: longContent,
        size: "medium",
    },
};
// Open on first render: with initialFocus="body" the cursor starts in the field, not on Cancel.
var FocusInBodyModal = function (args) {
    var _a = useState(""), name = _a[0], setName = _a[1];
    return (<Modal {...args} isOpen onClose={function () { }}>
      <TextField id="focus-in-body-name" label="Project name" value={name} onChange={function (e) { return setName(e.target.value); }}/>
    </Modal>);
};
export var FocusInBody = {
    render: function (args) { return <FocusInBodyModal {...args}/>; },
    args: {
        title: "New Project",
        size: "small",
        initialFocus: "body",
        actions: (<div style={{ display: "flex", gap: "8px" }}>
        <Button size="medium" type="tertiary" state="enabled" label="Cancel"/>
        <Button size="medium" type="primary" state="enabled" label="Create"/>
      </div>),
    },
};
// Open on first render with the list closed; Escape closes an open list first, then the Modal.
var WithSelectModal = function (args) {
    var _a = useState(true), isOpen = _a[0], setIsOpen = _a[1];
    var _b = useState(""), category = _b[0], setCategory = _b[1];
    return (<Modal {...args} isOpen={isOpen} onClose={function () { return setIsOpen(false); }}>
      <Select aria-label="Category" placeholder="Select a category" value={category} onChange={function (v) { return setCategory(v); }} options={[
            { value: "work", label: "Work" },
            { value: "personal", label: "Personal" },
        ]}/>
    </Modal>);
};
export var WithSelect = {
    render: function (args) { return <WithSelectModal {...args}/>; },
    args: { title: "Move Project", size: "small" },
};
// A row whose Delete opens a confirm; confirming removes the row, and with it the opener
var RemovedOpenerProbeBox = function (_a) {
    var withReturnFocus = _a.withReturnFocus;
    var _b = useState(["Alpha", "Beta"]), rows = _b[0], setRows = _b[1];
    var _c = useState(null), deleting = _c[0], setDeleting = _c[1];
    var heading = React.useRef(null);
    return (<div style={{ padding: "24px" }}>
      <h2 ref={heading} tabIndex={-1}>Rows</h2>
      {rows.map(function (row) { return (<div key={row}>
          {row}{" "}
          <button type="button" onClick={function () { return setDeleting(row); }}>{"Delete ".concat(row)}</button>
        </div>); })}
      <Modal isOpen={deleting !== null} size="small" title="Delete Row" onClose={function () { return setDeleting(null); }} returnFocus={withReturnFocus ? function () { return heading.current; } : undefined}>
        <button type="button" onClick={function () { setRows(rows.filter(function (r) { return r !== deleting; })); setDeleting(null); }}>
          Delete
        </button>
      </Modal>
    </div>);
};
export var RemovedOpenerProbe = {
    // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <RemovedOpenerProbeBox />; },
};
export var RemovedOpenerReturnFocusProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <RemovedOpenerProbeBox withReturnFocus/>; },
};
// Open on first render: the field and its count sit in `top` and stay put while the list scrolls under them.
var WithTopModal = function () {
    var _a = useState(""), query = _a[0], setQuery = _a[1];
    return (<Modal isOpen onClose={function () { }} title="Keyboard Shortcuts" size="small" initialFocus="body" actions={<Button size="small" type="tertiary" state="enabled" label="Close"/>} top={<TextField id="modal-top-search" type="search" size="small" aria-label="Search shortcuts" placeholder="Search by action or key" value={query} onChange={function (e) { return setQuery(e.target.value); }}/>}>
      {Array.from({ length: 30 }, function (_, i) { return (<p key={i}>Shortcut {i + 1}</p>); })}
    </Modal>);
};
export var WithTop = {
    render: function () { return <WithTopModal />; },
};
