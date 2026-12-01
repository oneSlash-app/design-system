import React, { useRef, useState } from "react";
import SidePane from "../components/sidePane";
import IconButton from "../components/iconButton";
import Button from "../components/button";
import Paragraph from "../components/paragraph";
import TitleBar from "../components/titleBar";
var meta = {
    title: "Components/SidePane",
    component: SidePane,
    parameters: { layout: "fullscreen" },
};
export default meta;
// A page with a document open beside it. From lg up the pane's start edge is a handle: drag it, or
// focus it and press the arrow keys (16px a step), Home and End.
function ResizableBox() {
    var _a = useState(true), open = _a[0], setOpen = _a[1];
    var _b = useState(448), width = _b[0], setWidth = _b[1];
    return (<div style={{ margin: "-1rem", display: "flex", height: "100dvh" }}>
      {/* Below lg the open pane takes the page's place, as in AppShell */}
      <div style={{ flex: 1, minWidth: 0, padding: "24px" }} className={open ? "hidden lg:block" : undefined}>
        <TitleBar title="Launch plan" actions={<IconButton color="iconOnly" state={open ? "selected" : "enabled"} size="medium" iconName="FileText" ariaLabel="Brief" aria-expanded={open} onClick={function () { return setOpen(true); }}/>}/>
        <div style={{ marginTop: "16px" }}>
          <Paragraph tone="secondary">Ben Carter: the brief is in the pane. Leave notes on anything that needs a change.</Paragraph>
        </div>
      </div>
      {open && (<SidePane title="Brief" onClose={function () { return setOpen(false); }} width={width} onWidthChange={setWidth}>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <Paragraph measure="none">Acme ships the new home page on Friday. Omar Reyes owns the copy and Dana Lee the screens.</Paragraph>
            <Paragraph measure="none" tone="secondary">The pane stays beside the page, so the thread and the brief read together.</Paragraph>
          </div>
        </SidePane>)}
    </div>);
}
// Also shot at 375px by tests/stories.spec.ts (the "shell" tag): there the pane takes the whole width
export var Resizable = {
    tags: ["shell"],
    render: function () { return <ResizableBox />; },
};
// `back` goes one step up inside the pane, and `meta` is one line under the title. The pane keeps its name.
function BackAndMetaBox() {
    var _a = useState("history"), step = _a[0], setStep = _a[1];
    var pane = useRef(null);
    var history = step === "history";
    return (<div style={{ margin: "-1rem", display: "flex", justifyContent: "flex-end", height: "100dvh" }}>
      <SidePane ref={pane} title={history ? "History" : "Plan"} onClose={function () { }} width={448} back={history ? (<Button size="small" type="textOnly" state="enabled" label="Back to Plan" decoIcon="ChevronLeft" onClickButton={function () {
                setStep("plan");
                // The button goes away, so the title takes focus once it shows the new step
                requestAnimationFrame(function () { var _a; return (_a = pane.current) === null || _a === void 0 ? void 0 : _a.focus(); });
            }}/>) : undefined} meta="2 of 5 done">
        <Paragraph measure="none">{history ? "Dana Lee changed the second step." : "Ship the new home page on Friday."}</Paragraph>
      </SidePane>
    </div>);
}
export var BackAndMeta = {
    tags: ["shell"],
    render: function () { return <BackAndMetaBox />; },
};
// `padding="none"`: for content that draws its own edges, such as code or a full-width list
export var NoPadding = {
    tags: ["shell"],
    render: function () { return (<div style={{ margin: "-1rem", display: "flex", justifyContent: "flex-end", height: "100dvh" }}>
      <SidePane title="Documents" onClose={function () { }} width={448} padding="none">
        <ul>
          {["Launch plan", "Brief", "Release notes"].map(function (name) { return (<li key={name} className="border-b border-misc-divider px-4 py-3">
              {name}
            </li>); })}
        </ul>
      </SidePane>
    </div>); },
};
