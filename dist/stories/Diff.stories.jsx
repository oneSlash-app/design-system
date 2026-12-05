import Diff, { diffLines } from "../components/diff";
var meta = {
    title: "Components/Diff",
    component: Diff,
    argTypes: {
        label: { control: "text" },
        maxRows: { control: "number" },
        emptyText: { control: "text" },
        wrap: { control: "boolean" },
        lineNumbers: { control: "boolean" },
    },
    decorators: [function (Story) { return <div style={{ width: 520, maxWidth: "100%" }}><Story /></div>; }],
};
export default meta;
var before = "export const limits = {\n  members: 5,\n  projects: 3,\n  exports: false,\n};";
var after = "export const limits = {\n  members: 10,\n  projects: 3,\n  exports: true,\n  support: 'email',\n};";
export var Short = {
    args: { id: "diff-short", label: "limits.ts", lines: diffLines(before, after) },
};
var longLine = "const url = 'https://api.acme.example/v1/projects/4f9c2a/exports?format=csv&include=members,invoices,comments,attachments&from=2026-01-01&to=2026-11-16';";
// Shot at 375px (the "phone" tag): the line scrolls inside its named region, never the page
export var LongLine = {
    tags: ["phone"],
    args: {
        id: "diff-long-line",
        label: "exports.ts",
        lines: diffLines("const url = '';\nexport { url };", "".concat(longLine, "\nexport { url };")),
    },
};
// Five lines tall; the rest scrolls inside the block
export var Capped = {
    args: {
        id: "diff-capped",
        label: "changelog.md",
        maxRows: 5,
        lines: diffLines(Array.from({ length: 12 }, function (_, i) { return "Entry ".concat(i + 1); }).join("\n"), Array.from({ length: 12 }, function (_, i) { return (i % 3 === 0 ? "Entry ".concat(i + 1, " updated") : "Entry ".concat(i + 1)); }).join("\n")),
    },
};
export var Empty = {
    args: { id: "diff-empty", label: "limits.ts", lines: diffLines(before, before) },
};
// The old and the new line number before each mark
export var LineNumbers = {
    args: { id: "diff-line-numbers", label: "limits.ts", lines: diffLines(before, after), lineNumbers: true },
};
