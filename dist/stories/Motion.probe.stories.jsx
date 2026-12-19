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
import Button from "../components/button";
import Card from "../components/card";
import IconButton from "../components/iconButton";
import LinkCard from "../components/linkCard";
import LinkRows from "../components/linkRows";
import MenuItem from "../components/menuItem";
import PeoplePicker from "../components/peoplePicker";
import Popover from "../components/popover";
import Select from "../components/select";
import Switch from "../components/switch";
import Tag from "../components/tag";
// For tests/motion.spec.ts only
var meta = { title: "Motion", tags: ["!dev", "!autodocs", "test-only"] };
export default meta;
export var PressProbe = {
    render: function () {
        var _a = useState(0), clicks = _a[0], setClicks = _a[1];
        var button = { size: "large", type: "primary", state: "enabled" };
        return (<div style={{ display: "grid", gap: 24, justifyItems: "start", height: 2000, alignContent: "start" }}>
        <Button {...button} label="Save" onClickButton={function () { return setClicks(function (n) { return n + 1; }); }}/>
        <output data-testid="clicks">{clicks}</output>
        <Button {...button} label="Stuck" state="disabled"/>
        <Button {...button} label="Waiting" loading/>
        {/* The two ways an app's own class can place a control: Tailwind v3 sets transform, v4 sets translate */}
        <div style={{ position: "relative", width: 300, height: 60 }}>
          <div className="[&>button]:absolute [&>button]:left-1/2 [&>button]:[transform:translateX(-50%)]">
            <Button {...button} label="By transform"/>
          </div>
        </div>
        <div style={{ position: "relative", width: 300, height: 60 }}>
          <div className="[&>button]:absolute [&>button]:left-1/2 [&>button]:[translate:-50%_0]">
            <Button {...button} label="By translate"/>
          </div>
        </div>
        <div style={{ width: 600 }}><MenuItem label="Wide row" onClick={function () { }}/></div>
        <div style={{ width: 300 }}><Card title="Linked card" body="Words." href="#card"/></div>
        <div style={{ width: 300 }}><Card title="Plain card" body="Words."/></div>
        <Button {...button} label="Linked button" href="#linked"/>
        <div style={{ width: 300 }}><MenuItem label="Linked row" href="#row"/></div>
        <div style={{ width: 300 }}><MenuItem label="Row with a link" onClick={function () { }} rightAction={<a href="#own">Own link</a>}/></div>
        <IconButton size="large" state="enabled" color="tertiary" iconName="Plus" ariaLabel="Add"/>
        <Tag variant="contained" size="medium" label="Design" onClick={function () { }}/>
        <div style={{ width: 300 }}><LinkCard title="Link card" href="#link-card"/></div>
        <div style={{ width: 300 }}><LinkRows items={[{ label: "Notes", href: "#notes" }]}/></div>
      </div>);
    },
};
// `answer` is what the parent does with a change: takes it, ignores it, or takes it after half a second
export var SwitchProbe = {
    args: { answer: "now", disabled: false, busy: false },
    render: function (_a) {
        var answer = _a.answer, disabled = _a.disabled, busy = _a.busy;
        var _b = useState(false), checked = _b[0], setChecked = _b[1];
        var _c = useState([]), calls = _c[0], setCalls = _c[1];
        return (<div style={{ width: 360, padding: "40px 16px" }}>
        <Switch label="Email alerts" checked={checked} disabled={disabled} busy={busy} onChange={function (next) {
                setCalls(function (c) { return __spreadArray(__spreadArray([], c, true), [next], false); });
                if (answer === "now")
                    setChecked(next);
                if (answer === "late")
                    setTimeout(function () { return setChecked(next); }, 500);
            }}/>
        <button type="button" id="by-app" onClick={function () { return setChecked(true); }}>On</button>
        <output data-testid="calls">{calls.join(" ")}</output>
      </div>);
    },
};
export var OpenProbe = {
    render: function () {
        var anchor = useRef(null);
        var _a = useState(false), open = _a[0], setOpen = _a[1];
        var _b = useState("a"), value = _b[0], setValue = _b[1];
        var _c = useState(""), query = _c[0], setQuery = _c[1];
        return (<div style={{ display: "grid", gap: 24, justifyItems: "start", height: 500, alignContent: "start" }}>
        <Button ref={anchor} size="large" type="secondary" state="enabled" label="More actions here" onClickButton={function () { return setOpen(function (o) { return !o; }); }}/>
        <button type="button" id="by-code" onClick={function () { return setTimeout(function () { return setOpen(true); }, 50); }}>Open by code</button>
        <Popover anchorEl={anchor.current} open={open} onClose={function () { return setOpen(false); }} aria-label="Actions">
          <div style={{ width: 240, height: 120 }}>Content</div>
        </Popover>
        <div style={{ width: 240 }}>
          <Select aria-label="Letter" value={value} onChange={function (v) { return setValue(v); }} options={[{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }]}/>
          <PeoplePicker id="people" label="People" people={[{ id: "1", name: "Ada Moss", email: "ada@example.com" }]} value={[]} onChange={function () { }} query={query} onQueryChange={setQuery}/>
        </div>
      </div>);
    },
};
