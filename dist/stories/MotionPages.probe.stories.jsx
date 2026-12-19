var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import React, { useState } from "react";
import Button from "../components/button";
import Calendar from "../components/calendar";
import Lightbox from "../components/lightbox";
import OpenFrom from "../components/openFrom";
import Pager from "../components/pager";
import TabbedPanels from "../components/tabbedPanels";
// Probes for tests/motion-pages.spec.ts. They are not part of the docs.
var meta = { title: "MotionPages", tags: ["!dev", "!autodocs", "test-only"] };
export default meta;
var button = { size: "medium", type: "secondary", state: "enabled" };
var names = ["Atlas", "Front Desk", "Field Notes", "Night Shift"];
var heights = [200, 320, 240, 200];
export var PagerProbe = {
    args: { answer: "now" },
    render: function (_a) {
        var answer = _a.answer;
        var _b = useState(1), index = _b[0], setIndex = _b[1];
        var _c = useState([]), calls = _c[0], setCalls = _c[1];
        var _d = useState(0), on = _d[0], setOn = _d[1];
        return (<div style={{ width: 360, padding: "0 15px" }}>
        <div style={{ display: "flex", gap: 8 }}>
          <Button {...button} label="Previous" state={index === 0 ? "disabled" : "enabled"} onClickButton={function () { return setIndex(function (i) { return i - 1; }); }}/>
          <Button {...button} label="Next" state={index === 3 ? "disabled" : "enabled"} onClickButton={function () { return setIndex(function (i) { return i + 1; }); }}/>
        </div>
        <Pager index={index} count={4} getLabel={function (i) { return names[i]; }} onIndexChange={function (i) {
                setCalls(function (c) { return __spreadArray(__spreadArray([], c, true), [i], false); });
                if (answer === "now")
                    setIndex(i);
                if (answer === "late")
                    setTimeout(function () { return setIndex(i); }, 500);
            }} renderPage={function (i) { return (<div data-page={i} style={{ height: heights[i], background: ["#cde", "#fdc", "#dfc", "#ccd"][i] }}>
              <h2>{names[i]}</h2>
              <button type="button" onClick={function () { return setOn(function (n) { return n + 1; }); }}>In {names[i]}</button>
              <div data-testid={"strip-".concat(i)} style={{ overflowX: "auto" }}><div style={{ width: 900 }}>A strip that scrolls</div></div>
              <input aria-label={"Field ".concat(i)}/>
            </div>); }}/>
        <p id="after">After</p>
        <output data-testid="calls">{calls.join(" ")}</output>
        <output data-testid="on">{on}</output>
      </div>);
    },
};
var picture = function (color) { return "data:image/svg+xml,".concat(encodeURIComponent("<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"400\" height=\"300\"><rect width=\"400\" height=\"300\" fill=\"".concat(color, "\"/></svg>"))); };
export var LightboxProbe = {
    render: function () {
        var _a = useState(0), index = _a[0], setIndex = _a[1];
        return (<Lightbox isOpen onClose={function () { }} index={index} onIndexChange={setIndex} images={["teal", "coral", "navy"].map(function (color) { return ({ src: picture(color), alt: "A ".concat(color, " field"), caption: "The ".concat(color, " one") }); })}/>);
    },
};
export var TabsProbe = {
    args: { layout: "top" },
    render: function (_a) {
        var layout = _a.layout;
        var _b = useState("one"), selected = _b[0], setSelected = _b[1];
        return (<div style={{ width: 360, padding: 15 }}>
        <TabbedPanels id="t" aria-label="Steps" layout={layout} selected={selected} onSelect={setSelected} items={["one", "two", "three"].map(function (id, i) { return ({ id: id, label: id, panel: <div style={{ height: 120 + i * 40 }}>Panel {id}</div> }); })}/>
        <button type="button" id="by-itself" onClick={function () { return setTimeout(function () { return setSelected("three"); }, 30); }}>Step by itself</button>
      </div>);
    },
};
export var CalendarProbe = {
    render: function () {
        var _a = useState("2026-10-14"), value = _a[0], setValue = _a[1];
        return <div style={{ padding: 40 }}><Calendar id="cal" aria-label="Day" value={value} onChange={setValue}/></div>;
    },
};
export var OpenProbe = {
    args: { start: "", panel: false },
    render: function (_a) {
        var start = _a.start, panel = _a.panel;
        var _b = useState(start || null), openId = _b[0], setOpenId = _b[1];
        var body = (<>
        <p style={{ height: 60, margin: 0 }}>Above</p>
        <OpenFrom openId={openId} list={<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {Array.from({ length: 24 }, function (_, i) { return (<button key={i} type="button" data-open-id={"p".concat(i)} style={{ height: 140 }} onClick={function () { return setOpenId("p".concat(i)); }}>Item {i}</button>); })}
              <input aria-label="Filter"/>
            </div>} page={openId && (<article data-testid="page" style={{ height: 1200 }}>
              <button type="button" onClick={function () { return setOpenId(null); }}>All Items</button>
              <button type="button" onClick={function () { return setOpenId("p23"); }}>Last one</button>
              <h2>Page {openId}</h2>
            </article>)}/>
      </>);
        return panel ? <div id="panel" style={{ height: 400, overflowY: "auto" }}>{body}</div> : body;
    },
};
