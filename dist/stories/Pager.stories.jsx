import React, { useState } from "react";
import Button from "../components/button";
import { Cluster, Stack } from "../components/layout";
import Pager from "../components/pager";
import Surface from "../components/surface";
var meta = {
    title: "Components/Pager",
    component: Pager,
};
export default meta;
var months = ["October", "November", "December"];
// The Buttons are outside the Pager, so they stay still
export var Default = {
    render: function () {
        var _a = useState(0), index = _a[0], setIndex = _a[1];
        return (<div style={{ maxWidth: 480 }}>
        <Stack gap="medium">
          <Cluster>
            <Button size="medium" type="secondary" state={index === 0 ? "disabled" : "enabled"} label="Previous" onClickButton={function () { return setIndex(index - 1); }}/>
            <Button size="medium" type="secondary" state={index === 2 ? "disabled" : "enabled"} label="Next" onClickButton={function () { return setIndex(index + 1); }}/>
          </Cluster>
          <Pager index={index} onIndexChange={setIndex} count={3} getLabel={function (i) { return months[i]; }} renderPage={function (i) { return <Surface>{months[i]}</Surface>; }}/>
        </Stack>
      </div>);
    },
};
