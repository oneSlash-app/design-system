import React from "react";
import { RiseLines } from "../internal/riseLines";
var meta = {
    title: "RiseLinesProbe",
    component: RiseLines,
};
export default meta;
var lines = ["Less noise.", "More living."];
// For tests/interactions.spec.ts only
export var Rise = {
    tags: ["!dev", "!autodocs", "test-only"],
    parameters: { layout: "fullscreen" },
    render: function () { return (<div>
      <h1 id="top" className="text-h1">
        <RiseLines lines={lines} motion="rise"/>
      </h1>
      <div style={{ height: 2400 }}/>
      <h2 id="far" className="text-h2">
        <RiseLines lines={lines} motion="rise"/>
      </h2>
      <div style={{ height: 1200 }}/>
    </div>); },
};
