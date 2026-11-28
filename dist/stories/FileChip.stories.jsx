import React, { useState } from "react";
import FileChip from "../components/fileChip";
import { Stack } from "../components/layout";
var meta = {
    title: "Components/FileChip",
    component: FileChip,
    decorators: [
        function (Story) { return (<div style={{ maxWidth: "560px" }}>
        <Story />
      </div>); },
    ],
};
export default meta;
export var States = {
    render: function () { return (<Stack gap="medium" align="start">
      <FileChip name="plan.pdf" kind="PDF" meta="2.1 MB" href="/files/plan"/>
      <FileChip name="notes.txt" kind="TXT" meta="4 KB" onClick={function () { }} onRemove={function () { }}/>
      <FileChip name="budget.xlsx" kind="XLS" meta="Uploading" state="uploading" onRemove={function () { }}/>
      <FileChip name="photo.png" kind="PNG" meta="Upload failed" state="failed" onRemove={function () { }}/>
      <FileChip name="sent-contract.pdf" kind="PDF" meta="1 MB"/>
      <FileChip name="a-very-long-file-name-that-would-stretch-the-row-if-it-were-not-cut-at-the-end-of-the-line.pdf" kind="PDF" meta="9 MB" onRemove={function () { }}/>
    </Stack>); },
};
// For tests/interactions.spec.ts: the remove button calls onRemove, which drops the chip here
function RemoveProbeBox() {
    var _a = useState(["plan.pdf", "notes.txt"]), names = _a[0], setNames = _a[1];
    return (<Stack gap="medium" align="start">
      {names.map(function (name) { return (<FileChip key={name} name={name} meta="1 MB" onRemove={function () { return setNames(function (n) { return n.filter(function (x) { return x !== name; }); }); }}/>); })}
    </Stack>);
}
export var RemoveProbe = {
    // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <RemoveProbeBox />; },
};
