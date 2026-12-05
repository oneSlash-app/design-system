import React, { useLayoutEffect, useRef, useState } from "react";
import Checkbox from "../components/checkBox";
var meta = {
    title: "Components/Checkbox",
    component: Checkbox,
    argTypes: {
        label: { control: "text" },
        checked: { control: "boolean" },
        disabled: { control: "boolean" },
    },
};
export default meta;
export var Default = {
    args: {
        label: "Accept terms and conditions",
        checked: false,
        disabled: false,
    },
};
export var Checked = {
    args: {
        label: "I agree to the privacy policy",
        checked: true,
        disabled: false,
    },
};
export var Disabled = {
    args: {
        label: "This option is disabled",
        checked: false,
        disabled: true,
    },
};
export var DisabledChecked = {
    args: {
        label: "Disabled and checked",
        checked: true,
        disabled: true,
    },
};
export var NoLabel = {
    args: {
        checked: false,
        disabled: false,
    },
};
// Mixed: the header checkbox of a partly selected list. A press checks it
function IndeterminateExample() {
    var _a = useState(false), checked = _a[0], setChecked = _a[1];
    return (<Checkbox label="Select all members" secondLabel="2 of 3 selected" checked={checked} indeterminate onChange={setChecked}/>);
}
export var Indeterminate = {
    render: function () { return <IndeterminateExample />; },
};
// For tests/interactions.spec.ts only: the parent never sets `checked`, as when rows that cannot be selected keep the list partly selected
function StaysMixedExample() {
    var _a = useState(0), presses = _a[0], setPresses = _a[1];
    return (<Checkbox label="Select all members" secondLabel={"Pressed ".concat(presses, " times")} checked={false} indeterminate onChange={function () { return setPresses(function (n) { return n + 1; }); }}/>);
}
export var StaysMixed = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <StaysMixedExample />; },
};
// For tests/interactions.spec.ts only: the parent owns `checked` and reads the box through a ref right after
// each render. 'Behind' counts the renders where the box still showed the old value.
function FollowsParentExample() {
    var _a = useState(false), checked = _a[0], setChecked = _a[1];
    var _b = useState(0), behind = _b[0], setBehind = _b[1];
    var box = useRef(null);
    useLayoutEffect(function () {
        if (box.current && box.current.checked !== checked)
            setBehind(function (n) { return n + 1; });
    }, [checked]);
    return (<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Checkbox ref={box} label="Email me" secondLabel={"Behind ".concat(behind, " times")} checked={checked} onChange={setChecked}/>
      <button type="button" onClick={function () { return setChecked(function (c) { return !c; }); }}>Flip</button>
      <button type="button" onClick={function () { var _a; return (_a = box.current) === null || _a === void 0 ? void 0 : _a.focus(); }}>Focus the box</button>
    </div>);
}
export var FollowsParent = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <FollowsParentExample />; },
};
