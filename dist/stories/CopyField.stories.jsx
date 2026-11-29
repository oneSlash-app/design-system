import React, { useEffect, useState } from "react";
import CopyField from "../components/copyField";
var meta = {
    title: "Components/CopyField",
    component: CopyField,
    argTypes: {
        label: { control: "text" },
        value: { control: "text" },
        copyLabel: { control: "text" },
        copiedLabel: { control: "text" },
        mono: { control: "boolean" },
        reveal: { control: "select", options: [undefined, "once"] },
    },
    decorators: [function (Story) { return <div style={{ width: 420 }}><Story /></div>; }],
};
export default meta;
export var Default = {
    args: { id: "copyfield-default", label: "Invite link", value: "https://acme.example/invite/4f9c2a" },
};
export var RevealOnce = {
    args: {
        id: "copyfield-reveal",
        label: "API key",
        value: "ak_live_7Hq2xW9mT4vB",
        mono: true,
        reveal: "once",
    },
};
// For tests/interactions.spec.ts: stubs navigator.clipboard so the button meets a refusal, no clipboard, or a write that works.
// `writes` counts what reached the clipboard.
function ProbeBox(_a) {
    var clipboard = _a.clipboard;
    var _b = useState(0), writes = _b[0], setWrites = _b[1];
    useEffect(function () {
        var original = Object.getOwnPropertyDescriptor(Navigator.prototype, "clipboard");
        var stub = clipboard === "missing"
            ? undefined
            : {
                writeText: function (_text) {
                    if (clipboard === "refuse")
                        return Promise.reject(new DOMException("Denied", "NotAllowedError"));
                    setWrites(function (n) { return n + 1; });
                    return Promise.resolve();
                },
            };
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: stub });
        return function () {
            delete navigator.clipboard;
            if (original)
                Object.defineProperty(Navigator.prototype, "clipboard", original);
        };
    }, [clipboard]);
    return (<div style={{ width: 420 }}>
      <CopyField id="copyfield-probe" label="API key" value="ak_live_7Hq2xW9mT4vB" mono/>
      <p>
        Writes: <output data-testid="writes">{writes}</output>
      </p>
    </div>);
}
export var Probe = {
    // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
    tags: ["!dev", "!autodocs", "test-only"],
    args: { clipboard: "refuse" },
    render: function (args) { return <ProbeBox {...args}/>; },
};
