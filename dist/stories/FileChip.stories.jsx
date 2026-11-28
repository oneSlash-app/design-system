import React from "react";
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
