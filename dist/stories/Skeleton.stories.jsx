import React from "react";
import Skeleton from "../components/skeleton";
var meta = {
    title: "Components/Skeleton",
    component: Skeleton,
    argTypes: {
        variant: { control: "select", options: ["text", "block", "circle"] },
        width: { control: "select", options: ["full", "large", "medium", "small"] },
        height: { control: "select", options: ["small", "medium", "large"] },
        lines: { control: "number" },
        label: { control: "text" },
    },
    decorators: [function (Story) { return <div style={{ width: 360 }}><Story /></div>; }],
};
export default meta;
export var Default = { args: { label: "Loading invoices" } };
// The three shapes, with a stack of text lines and each block height
export var Shapes = {
    render: function () { return (<div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Skeleton lines={3}/>
      <Skeleton variant="circle"/>
      <Skeleton variant="block" height="small" width="large"/>
      <Skeleton variant="block" height="medium" width="medium"/>
      <Skeleton variant="block" height="large" width="small"/>
      <Skeleton label="Loading invoices"/>
    </div>); },
};
