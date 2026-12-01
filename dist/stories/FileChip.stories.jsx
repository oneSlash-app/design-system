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
var picture = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23dfe9f2'/%3E%3Ccircle cx='120' cy='32' r='14' fill='%23f2c46d'/%3E%3Cpath d='M0 90 50 60l40 22 30-18 40 24v32H0z' fill='%232f6b4f'/%3E%3C/svg%3E";
// A thumbnail takes the place of `kind`. Uploading and failed keep their marks; a picture that does not load shows `kind`.
export var Thumbnails = {
    render: function () { return (<Stack gap="medium" align="start">
      <FileChip name="hills.png" kind="PNG" thumbnail={picture} meta="2.1 MB" onRemove={function () { }}/>
      <FileChip name="uploading.png" kind="PNG" thumbnail={picture} meta="Uploading" state="uploading" onRemove={function () { }}/>
      <FileChip name="too-large.png" kind="PNG" thumbnail={picture} meta="Upload failed" state="failed" onRemove={function () { }}/>
      <FileChip name="broken.png" kind="PNG" thumbnail="data:image/png;base64,bm90IGFuIGltYWdl" meta="4 KB" onRemove={function () { }}/>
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
// For tests/interactions.spec.ts only: the buttons change one chip's thumbnail URL
function ThumbnailProbeBox() {
    var _a = useState("data:image/png;base64,bm90IGFuIGltYWdl"), url = _a[0], setUrl = _a[1];
    return (<>
      <FileChip name="hills.png" kind="PNG" thumbnail={url}/>
      <button type="button" onClick={function () { return setUrl(picture); }}>
        Good URL
      </button>
      <button type="button" onClick={function () { return setUrl("data:image/png;base64,bm90IGFuIGltYWdl"); }}>
        Broken URL
      </button>
    </>);
}
export var ThumbnailProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <ThumbnailProbeBox />; },
};
