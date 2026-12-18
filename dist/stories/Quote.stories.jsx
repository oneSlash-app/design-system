import React from "react";
import Quote from "../components/quote";
var meta = {
    title: "Components/Quote",
    component: Quote,
    argTypes: {
        size: { control: "select", options: ["large", "medium"] },
    },
};
export default meta;
// One quote that makes a section's point: the words large, the person under them
export var Large = {
    args: {
        size: "large",
        words: "We stopped holding a status meeting. Everyone reads the channel on Monday and knows where each task stands.",
        name: "Mia Park",
        detail: "Head of Support, Harbor Studio",
    },
};
// A quote among others: the person first, so names line up in a grid
export var Medium = {
    args: {
        words: "A new engineer searched our notes on day one and found why we chose the queue we use.",
        name: "Leo Grant",
        detail: ["Engineering Manager", "Tindrel Labs"],
    },
    decorators: [function (Story) { return <div style={{ width: 300 }}><Story /></div>; }],
};
