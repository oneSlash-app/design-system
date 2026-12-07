import React, { useEffect, useRef } from "react";
import { Bot } from "lucide-react";
import Message from "../components/message";
import UserImage from "../components/userImage";
import Tag from "../components/tag";
import TimeStamp from "../components/timeStamp";
import Paragraph from "../components/paragraph";
import IconButton from "../components/iconButton";
import { Cluster } from "../components/layout";
var meta = {
    title: "Components/Message",
    component: Message,
    decorators: [
        function (Story) { return (<div style={{ maxWidth: "560px" }}>
        <Story />
      </div>); },
    ],
};
export default meta;
var at = function (time) { return <TimeStamp createdAt={new Date("2025-01-15T".concat(time, ":00Z"))} dateFormat="absolute" data="time"/>; };
var rowActions = (<>
    <IconButton color="iconOnly" state="enabled" size="tiny" iconName="Copy" ariaLabel="Copy message"/>
    <IconButton color="iconOnly" state="enabled" size="tiny" iconName="Ellipsis" ariaLabel="More actions"/>
  </>);
export var Person = {
    render: function () { return (<Message avatar={<UserImage userHandle="Alice Brown"/>} name="Alice Brown" meta={at("10:42")}>
      <Paragraph>Can someone check the numbers in the Q3 plan before Friday?</Paragraph>
    </Message>); },
};
export var Agent = {
    render: function () { return (<Message avatar={<UserImage userHandle="Acme Agent" icon={Bot}/>} name="Acme Agent" meta={<>
          <Tag variant="contained" size="small" label="Agent"/>
          {at("10:43")}
          <Paragraph size="caption" tone="secondary">Model name</Paragraph>
        </>}>
      <Paragraph>The totals match the sheet. Two rows in March use last year's rate.</Paragraph>
    </Message>); },
};
export var Compact = {
    render: function () { return (<>
      <Message avatar={<UserImage userHandle="Alice Brown"/>} name="Alice Brown" meta={at("10:42")}>
        <Paragraph>Can someone check the numbers in the Q3 plan before Friday?</Paragraph>
      </Message>
      <Message compact>
        <Paragraph>The sheet is in the shared folder.</Paragraph>
      </Message>
      <Message compact footer={<Cluster gap="small"><Tag variant="contained" size="small" label="Q3 plan.xlsx" iconName="Paperclip"/></Cluster>}>
        <Paragraph>Here it is.</Paragraph>
      </Message>
    </>); },
};
// The visual test cannot hover, so focus in the first row reveals its actions, as a keyboard user sees them.
// Narrow, to show the actions keep to their own column and leave the name line whole.
var FocusedActions = function () {
    var ref = useRef(null);
    useEffect(function () {
        var _a, _b;
        (_b = (_a = ref.current) === null || _a === void 0 ? void 0 : _a.querySelector("button")) === null || _b === void 0 ? void 0 : _b.focus();
    }, []);
    return (<div ref={ref} style={{ width: "320px" }}>
      <Message avatar={<UserImage userHandle="Alice Brown"/>} name="Alice Brown" meta={at("10:42")} actions={rowActions}>
        <Paragraph>Can someone check the numbers in the Q3 plan before Friday?</Paragraph>
      </Message>
      <Message avatar={<UserImage userHandle="Ben Carter"/>} name="Ben Carter" meta={at("10:44")} actions={rowActions} tone="highlight">
        <Paragraph>On it. I will send the fixes by noon.</Paragraph>
      </Message>
    </div>);
};
export var WithActions = {
    render: function () { return <FocusedActions />; },
};
// Shown with no hover and no focus, as when a menu opened from More is open
export var ActionsVisible = {
    render: function () { return (<Message avatar={<UserImage userHandle="Alice Brown"/>} name="Alice Brown" meta={at("10:42")} actions={rowActions} actionsVisible>
      <Paragraph>Can someone check the numbers in the Q3 plan before Friday?</Paragraph>
    </Message>); },
};
// Test-only: a button that scrolls to a row and moves focus to it through the row's ref.
// The row is not a tab stop, so focus() does nothing here; the ref is what a page uses to scroll to it.
var RefProbeBox = function () {
    var ref = useRef(null);
    return (<div style={{ width: "320px" }}>
      <IconButton color="iconOnly" state="enabled" size="tiny" iconName="Copy" ariaLabel="Go to message" onClick={function () { var _a; return (_a = ref.current) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ block: "center" }); }}/>
      <div style={{ height: 120, overflowY: "auto" }}>
        <div style={{ height: 400 }}/>
        <Message ref={ref} id="ref-target" aria-label="Linked message" tone="highlight" name="Ben Carter">
          <Paragraph>This one is linked.</Paragraph>
        </Message>
        <div style={{ height: 400 }}/>
      </div>
    </div>);
};
export var RefProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <RefProbeBox />; },
};
