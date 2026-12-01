import React, { useRef, useState } from "react";
import AvatarStack from "../components/avatarStack";
import Popover from "../components/popover";
import List from "../components/list";
import { Stack } from "../components/layout";
var meta = {
    title: "Components/AvatarStack",
    component: AvatarStack,
};
export default meta;
var everyone = [
    { name: "Dana Lee" },
    { name: "Ben Carter" },
    { name: "Omar Reyes" },
    { name: "Mia Park" },
    { name: "Leo Grant" },
    { name: "Ana Silva" },
    { name: "Sam Ortiz" },
    { name: "Ivy Chen" },
    { name: "Noah Webb" },
];
export var Sizes = {
    render: function () { return (<Stack gap="large" align="start">
      {[24, 32].map(function (size) { return (<Stack key={size} gap="medium" align="start">
          {[1, 3, 4, 9].map(function (n) { return (<AvatarStack key={n} people={everyone.slice(0, n)} size={size}/>); })}
        </Stack>); })}
    </Stack>); },
};
function PopoverBox() {
    var _a = useState(null), anchor = _a[0], setAnchor = _a[1];
    var triggerRef = useRef(null);
    return (<div style={{ paddingBottom: "220px" }}>
      <AvatarStack people={everyone.slice(0, 6)} onClick={function (event) {
            triggerRef.current = event.currentTarget;
            setAnchor(anchor ? null : event.currentTarget);
        }}/>
      <Popover open={anchor !== null} anchorEl={anchor} onClose={function () { return setAnchor(null); }} returnFocus>
        <div style={{ padding: "12px 16px" }}>
          <List items={everyone.slice(0, 6).map(function (p) { return p.name; })}/>
        </div>
      </Popover>
    </div>);
}
export var WithPopover = {
    render: function () { return <PopoverBox />; },
};
// `grayscale` greys the letter circles
export var Grayscale = {
    args: { people: everyone.slice(0, 6), grayscale: true },
};
