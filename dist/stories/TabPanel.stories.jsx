import React, { useState } from "react";
import Tab from "../components/tab";
import TabsContainer from "../components/tabsContainer";
import TabPanel from "../components/tabPanel";
import Paragraph from "../components/paragraph";
var meta = {
    title: "Components/TabPanel",
    component: TabPanel,
    decorators: [function (Story) { return <div style={{ width: 480, maxWidth: "100%" }}><Story /></div>; }],
};
export default meta;
var views = ["Channels", "Tasks", "Notes", "Files", "Agent"];
function Tabs(_a) {
    var count = _a.count;
    var _b = useState(0), selected = _b[0], setSelected = _b[1];
    var list = views.slice(0, count);
    return (<>
      <TabsContainer aria-label="Views">
        {list.map(function (v, i) { return (<Tab key={v} id={"demo-tab-".concat(i)} controls={"demo-panel-".concat(i)} label={v} isSelected={i === selected} onClickTab={function () { return setSelected(i); }}/>); })}
      </TabsContainer>
      {list.map(function (v, i) { return (<TabPanel key={v} id={"demo-panel-".concat(i)} labelledBy={"demo-tab-".concat(i)} selected={i === selected}>
          <Paragraph>The panel for {v}.</Paragraph>
        </TabPanel>); })}
    </>);
}
export var Default = { render: function () { return <Tabs count={3}/>; } };
// For tests/interactions.spec.ts only: five tabs, which are wider than a phone, so the row scrolls inside itself
export var FiveTabs = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Tabs count={5}/>; },
};
