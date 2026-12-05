import React from "react";
import ProductDemoScripted from "../cases/product-demo/scripted";
var meta = {
    title: "ProductDemo",
    component: ProductDemoScripted,
};
export default meta;
// For tests/interactions.spec.ts only: plays on open as a real site does, unless the visitor asks for reduced motion
export var ScriptedProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <ProductDemoScripted autoPlay={!window.matchMedia("(prefers-reduced-motion: reduce)").matches}/>; },
};
