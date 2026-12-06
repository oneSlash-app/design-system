import React, { useEffect, useState } from "react";
import CodeBlock from "../components/codeBlock";
import Surface from "../components/surface";
var meta = {
    title: "Components/CodeBlock",
    component: CodeBlock,
    argTypes: {
        label: { control: "text" },
        language: { control: "text" },
        wrap: { control: "boolean" },
        maxRows: { control: "number" },
        copyLabel: { control: "text" },
        copiedLabel: { control: "text" },
        framed: { control: "boolean" },
    },
    decorators: [function (Story) { return <div style={{ width: 520, maxWidth: "100%" }}><Story /></div>; }],
};
export default meta;
export var Short = {
    args: {
        id: "codeblock-short",
        label: "button.tsx",
        language: "tsx",
        code: "import { Tag } from 'oneslash-design-system';\n\nexport function Status() {\n  return <Tag label=\"Paid\" />;\n}",
    },
};
var longLine = "curl -X POST 'https://api.acme.example/v1/projects/4f9c2a/exports?format=csv&include=members,invoices,comments,attachments&from=2026-01-01&to=2026-11-16&timezone=America/Los_Angeles' -H 'Authorization: Bearer example-token-123'";
// Shot at 375px (the "phone" tag): the line scrolls inside its named region, never the page
export var LongLine = {
    tags: ["phone"],
    args: { id: "codeblock-long-line", label: "Install command", language: "bash", code: longLine },
};
// Five lines tall; the rest scrolls inside the block, and Copy takes all of it
export var MaxRows = {
    args: {
        id: "codeblock-max-rows",
        label: "Tool result",
        wrap: true,
        maxRows: 5,
        code: Array.from({ length: 12 }, function (_, i) { return "Row ".concat(i + 1, ": read file ").concat(i + 1, " of 12"); }).join("\n"),
    },
};
// For tests/interactions.spec.ts: a 300-character line, and a stubbed navigator.clipboard that refuses, is missing or accepts.
// `writes` counts what reached the clipboard.
function ProbeBox(_a) {
    var clipboard = _a.clipboard, wrap = _a.wrap;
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
    return (<div>
      <CodeBlock id="codeblock-probe" label="Install command" language="bash" code={"x".repeat(300)} wrap={wrap}/>
      <p>
        Writes: <output data-testid="writes">{writes}</output>
      </p>
    </div>);
}
export var Probe = {
    tags: ["!dev", "!autodocs", "test-only"],
    args: { clipboard: "accept", wrap: false },
    render: function (args) { return <ProbeBox {...args}/>; },
};
// On a panel the code's own colour is close to the one around it: `framed` draws its edge.
export var Framed = {
    render: function () { return (<Surface tone="panel">
      <CodeBlock id="codeblock-framed" label="Backup codes" framed code={["4821-7730", "1193-0456", "6620-9184"].join("\n")}/>
    </Surface>); },
};
