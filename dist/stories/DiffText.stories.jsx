import DiffText, { diffWords } from "../components/diffText";
var meta = {
    title: "Components/DiffText",
    component: DiffText,
    argTypes: {
        label: { control: "text" },
    },
    decorators: [function (Story) { return <div style={{ width: 360, maxWidth: "100%" }}><Story /></div>; }],
};
export default meta;
var draft = "Hi Ben, can you send the report before Friday? I need it for the review.";
var rewrite = "Hi Ben, could you send me the report by Friday? I need it for the review.";
export var Changes = {
    args: { label: "Suggested text", words: diffWords(draft, rewrite) },
};
export var NoChanges = {
    args: { label: "Suggested text", words: diffWords(draft, draft) },
};
// Shot at 375px (the "phone" tag): one unbroken word wraps inside the block, never the page
export var LongWord = {
    tags: ["phone"],
    args: {
        label: "Suggested text",
        words: diffWords("See the file at home.", "See the file at ".concat("a".repeat(80), " now.")),
    },
};
