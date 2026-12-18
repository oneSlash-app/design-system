import React, { useState } from "react";
import TabsContainer from "../components/tabsContainer";
import Tab from "../components/tab";
var meta = {
    title: "Components/TabsContainer",
    component: TabsContainer,
};
export default meta;
var TabsWrapper = function (_a) {
    var tabs = _a.tabs, size = _a.size;
    var _b = useState(0), selected = _b[0], setSelected = _b[1];
    return (<TabsContainer>
      {tabs.map(function (tab, index) { return (<Tab key={tab} label={tab} size={size} isSelected={selected === index} onClickTab={function () { return setSelected(index); }}/>); })}
    </TabsContainer>);
};
var TabsFillWrapper = function () {
    var _a = useState(0), selected = _a[0], setSelected = _a[1];
    return (<TabsContainer fill>
      {["Log In", "Sign Up"].map(function (tab, index) { return (<Tab key={tab} label={tab} isSelected={selected === index} onClickTab={function () { return setSelected(index); }}/>); })}
    </TabsContainer>);
};
export var Default = {
    render: function () { return <TabsWrapper tabs={["Tab 1", "Tab 2", "Tab 3"]}/>; },
};
export var TwoTabs = {
    render: function () { return <TabsWrapper tabs={["Active", "Archived"]}/>; },
};
export var ManyTabs = {
    render: function () { return (<TabsWrapper tabs={["Overview", "Analytics", "Reports", "Settings", "Users", "Billing"]}/>); },
};
var TabsWithIconsWrapper = function () {
    var _a = useState(0), selected = _a[0], setSelected = _a[1];
    var tabs = [
        { label: "Home", icon: "Home" },
        { label: "Files", icon: "Folder" },
        { label: "Settings", icon: "Settings" },
    ];
    return (<TabsContainer>
      {tabs.map(function (tab, index) { return (<Tab key={tab.label} label={tab.label} decoIcon={tab.icon} isSelected={selected === index} onClickTab={function () { return setSelected(index); }}/>); })}
    </TabsContainer>);
};
export var WithIcons = {
    render: function () { return <TabsWithIconsWrapper />; },
};
var TabsWithSecondLabelWrapper = function () {
    var _a = useState(0), selected = _a[0], setSelected = _a[1];
    var tabs = [
        { label: "Dashboard", secondLabel: "Overview" },
        { label: "Analytics", secondLabel: "Last 7 days" },
        { label: "Reports", secondLabel: "12 new" },
    ];
    return (<TabsContainer>
      {tabs.map(function (tab, index) { return (<Tab key={tab.label} label={tab.label} secondLabel={tab.secondLabel} isSelected={selected === index} onClickTab={function () { return setSelected(index); }}/>); })}
    </TabsContainer>);
};
export var WithSecondLabel = {
    render: function () { return <TabsWithSecondLabelWrapper />; },
};
export var AllSizes = {
    render: function () { return (<div style={{ display: "flex", flexDirection: "column", gap: "16px", alignItems: "flex-start" }}>
      <TabsWrapper tabs={["Overview", "Analytics", "Reports"]} size="medium"/>
      <TabsWrapper tabs={["Overview", "Analytics", "Reports"]} size="small"/>
      <TabsWrapper tabs={["Overview", "Analytics", "Reports"]} size="tiny"/>
    </div>); },
};
export var Overflowing = {
    render: function () { return (<div style={{ width: "260px" }}>
      <TabsWrapper tabs={["Overview", "Analytics", "Reports", "Settings", "Users", "Billing"]}/>
    </div>); },
};
// `fill`: as wide as the parent, every tab an equal share
export var Fill = {
    render: function () { return (<div style={{ width: 360 }}>
      <TabsFillWrapper />
    </div>); },
};
var TabsSideWrapper = function () {
    var _a = useState(0), selected = _a[0], setSelected = _a[1];
    return (<div style={{ width: 240 }}>
      <TabsContainer layout="side" aria-label="Steps">
        {["Connect your inbox", "Sort what comes in", "Draft the answers"].map(function (tab, index) { return (<Tab key={tab} label={tab} size="small" isSelected={selected === index} onClickTab={function () { return setSelected(index); }}/>); })}
      </TabsContainer>
    </div>);
};
// `layout="side"`: a column from md, a row that scrolls on a phone
export var Side = {
    render: function () { return <TabsSideWrapper />; },
};
