var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import React, { useRef, useState } from "react";
import Composer from "../components/composer";
import IconButton from "../components/iconButton";
import Tag from "../components/tag";
import FileChip from "../components/fileChip";
import Alert from "../components/alert";
import Button from "../components/button";
import Paragraph from "../components/paragraph";
import { Cluster } from "../components/layout";
import Menu from "../components/menu";
import MenuItem from "../components/menuItem";
var meta = {
    title: "Components/Composer",
    component: Composer,
    decorators: [
        function (Story) { return (<div style={{ maxWidth: "560px" }}>
        <Story />
      </div>); },
    ],
};
export default meta;
// The caller owns the value and clears it once the message is taken
function Box(_a) {
    var _b = _a.initial, initial = _b === void 0 ? "" : _b, props = __rest(_a, ["initial"]);
    var _c = useState(initial), value = _c[0], setValue = _c[1];
    return (<Composer id="story-composer" aria-label="Message Acme Agent" placeholder="Message Acme Agent" value={value} onChange={setValue} onSubmit={function () { return setValue(""); }} {...props}/>);
}
var tools = (<>
    <IconButton color="iconOnly" state="enabled" size="small" iconName="Paperclip" ariaLabel="Attach Files"/>
    <IconButton color="iconOnly" state="enabled" size="small" iconName="AtSign" ariaLabel="Mention"/>
  </>);
export var Empty = { render: function () { return <Box />; } };
export var WithText = {
    render: function () { return <Box initial={"Can you check the numbers in the Q3 plan?\nThe March rows look off."}/>; },
};
export var WithTools = { render: function () { return <Box tools={tools} initial="Here is the sheet."/>; } };
export var WithAttachments = {
    render: function () { return (<Box tools={tools} initial="Both files are attached." above={<Cluster gap="small">
          <Tag variant="contained" size="medium" label="q3-plan.xlsx" iconName="FileSpreadsheet"/>
          <Tag variant="contained" size="medium" label="notes.pdf" iconName="FileText"/>
        </Cluster>}/>); },
};
export var Stop = { render: function () { return <Box tools={tools} onStop={function () { }}/>; } };
export var Disabled = {
    render: function () { return (<Box disabled tools={<IconButton color="iconOnly" state="disabled" size="small" iconName="Paperclip" ariaLabel="Attach Files"/>} above={<Alert variant="inline" type="info" message="You have used all of today's messages to Acme Agent." autoDismiss={false}/>}/>); },
};
// Editing a sent message: Cancel and Save take the send control's place; Enter still saves
export var WithActions = {
    render: function () { return (<Box initial="The totals match the sheet." actions={<Cluster gap="small">
          <Button size="small" type="secondary" state="enabled" label="Cancel"/>
          <Button size="small" type="primary" state="enabled" label="Save"/>
        </Cluster>}/>); },
};
// Dropped and pasted files wait in `above`. The attach button stays, for people who do not drag.
// A live line says what was added: the Composer announces nothing.
function DropBox(_a) {
    var _b = _a.disabled, disabled = _b === void 0 ? false : _b;
    var _c = useState([]), files = _c[0], setFiles = _c[1];
    var _d = useState(0), drops = _d[0], setDrops = _d[1];
    var _e = useState(""), said = _e[0], setSaid = _e[1];
    var add = function (added) {
        setFiles(function (list) { return __spreadArray(__spreadArray([], list, true), added.map(function (f) { return f.name; }), true); });
        setSaid(added.length === 1 ? "".concat(added[0].name, " added") : "".concat(added.length, " files added"));
    };
    return (<>
      <Box disabled={disabled} tools={tools} spellCheck lang="en" onDropFiles={function (added) {
            setDrops(function (n) { return n + 1; });
            add(added);
        }} onPaste={function (e) {
            var pasted = Array.from(e.clipboardData.files);
            if (pasted.length === 0)
                return; // Text pastes as usual
            e.preventDefault();
            add(pasted);
        }} above={files.length > 0 ? (<Cluster gap="small">
              {files.map(function (name, i) { return (<FileChip key={"".concat(name, "-").concat(i)} name={name} onRemove={function () { return setFiles(function (list) { return list.filter(function (_, n) { return n !== i; }); }); }}/>); })}
            </Cluster>) : undefined}/>
      <Paragraph size="caption" tone="secondary">
        <span role="status">{said}</span>
      </Paragraph>
      <output data-testid="drops" hidden>
        {drops}
      </output>
    </>);
}
// Drag a file from the desktop onto the box: its border turns dashed. Dropped and pasted files are added.
export var DropAndPaste = { render: function () { return <DropBox />; } };
export var DropProbe = {
    // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
    tags: ["!dev", "!autodocs", "test-only"],
    args: { disabled: false },
    render: function (args) { return <DropBox disabled={args.disabled}/>; },
};
// For tests/interactions.spec.ts: counts submits and stops on screen. Its args are set from the URL.
function ProbeBox(_a) {
    var submitOnEnter = _a.submitOnEnter, canSubmit = _a.canSubmit, disabled = _a.disabled, sending = _a.sending, stop = _a.stop, withActions = _a.withActions, takeEnter = _a.takeEnter, withAbove = _a.withAbove;
    var ref = useRef(null);
    var _b = useState(""), value = _b[0], setValue = _b[1];
    var _c = useState(0), submits = _c[0], setSubmits = _c[1];
    var _d = useState(0), stops = _d[0], setStops = _d[1];
    var _e = useState([]), log = _e[0], setLog = _e[1];
    var note = function (entry) { return setLog(function (l) { return __spreadArray(__spreadArray([], l, true), [entry], false); }); };
    // onFocus, onBlur and onSelect, kept apart from the key log; empty until the field is used
    var _f = useState([]), events = _f[0], setEvents = _f[1];
    var noteEvent = function (entry) { return setEvents(function (l) { return __spreadArray(__spreadArray([], l, true), [entry], false); }); };
    return (<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <Composer ref={ref} id="probe" aria-label="Probe" placeholder="Probe" value={value} onChange={setValue} onSubmit={function () {
            setSubmits(function (n) { return n + 1; });
            note("submit");
        }} canSubmit={canSubmit} submitOnEnter={submitOnEnter} disabled={disabled} sending={sending} onStop={stop ? function () { return setStops(function (n) { return n + 1; }); } : undefined} actions={withActions ? <Button size="small" type="primary" state="enabled" label="Save"/> : undefined} above={withAbove ? (<>
              <Paragraph>Acme Agent is reading the sheet.</Paragraph>
              <Menu role="listbox" aria-label="People">
                <MenuItem role="option" size="small" tabIndex={-1} label="Ada Brown" onClick={function () { return note("picked:Ada"); }}/>
              </Menu>
            </>) : undefined} onKeyDown={function (e) {
            note("key:".concat(e.key));
            if (takeEnter && e.key === "Enter")
                e.preventDefault();
        }} onFocus={function () { return noteEvent("focus"); }} onBlur={function () { return noteEvent("blur"); }} onSelect={function (e) { return noteEvent("select:".concat(e.currentTarget.selectionStart, "-").concat(e.currentTarget.selectionEnd)); }}/>
      <Paragraph>
        Submits: <output data-testid="submits">{submits}</output> Stops: <output data-testid="stops">{stops}</output>
      </Paragraph>
      <Paragraph>
        <span data-testid="log">{log.join(" ")}</span>
        <span data-testid="events">{events.join(" ")}</span>
      </Paragraph>
      <Button size="small" type="secondary" state="enabled" label="Focus End" onClickButton={function () {
            var field = ref.current;
            if (!field)
                return;
            field.focus();
            field.setSelectionRange(field.value.length, field.value.length);
        }}/>
    </div>);
}
export var Probe = {
    // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
    tags: ["!dev", "!autodocs", "test-only"],
    args: { submitOnEnter: true, disabled: false, sending: false, stop: false, withActions: false, takeEnter: false, withAbove: false },
    argTypes: { canSubmit: { control: "boolean" } },
    render: function (args) { return <ProbeBox {...args}/>; },
};
