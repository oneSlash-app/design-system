import React, { useEffect, useRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import Markdown from "../components/markdown";
var meta = {
    title: "Components/Markdown",
    component: Markdown,
    argTypes: {
        text: { control: "text" },
        headingLevel: { control: "inline-radio", options: [2, 3] },
        size: { control: "inline-radio", options: ["body1", "body2"] },
    },
    decorators: [function (Story) { return <div style={{ width: 560, maxWidth: "100%" }}><Story /></div>; }],
};
export default meta;
var agentReply = "# Export your projects\n\nYou can export **every project** as a CSV file. The [export guide](https://acme.example/docs/exports) lists each column.\n\n1. Open **Settings** and pick *Exports*.\n2. Choose what goes in the file:\n   - Members and their roles\n   - Invoices from the last year\n3. Select `Export`. The file arrives by email within a few minutes.\n\n```ts\nconst res = await fetch('https://api.acme.example/v1/exports?format=csv&include=members,invoices,comments,attachments');\n```\n\n---\n\nQuestions? Write to [help@acme.example](mailto:help@acme.example).";
// Shot at 1024 and 375 (the "shell" tag): the long line scrolls inside the code block, never the page
export var AgentReply = {
    tags: ["shell"],
    args: { id: "markdown-reply", text: agentReply },
};
var fallbacks = "## What did not render\n\n| Plan | Price |\n| --- | ---: |\n| Free | $0 |\n| Pro | $12 |\n\n![A chart of exports by week](https://acme.example/chart.png)\n\n<script>alert('hi')</script> <b>raw HTML shows as text</b>\n\n[A link that runs a script](javascript:alert(1)) prints its words with no link.\n\n> A quote reads as its text.";
// A table is a code block named Table, an image its alt text, and HTML and an unsafe link are text
export var Fallbacks = {
    tags: ["shell"],
    args: { id: "markdown-fallbacks", text: fallbacks },
};
// A reply still streaming: the fence is not closed yet, so the code runs to the end
export var Streaming = {
    tags: ["shell"],
    args: {
        id: "markdown-streaming",
        text: "Add the client, then call it:\n\n```ts\nimport { Acme } from 'acme';\n\nconst acme = new Acme({ key: process.env.ACME_KEY });\nawait acme.exports.cre",
    },
};
// Test-only: the server markup is put on the page, then React hydrates it. `data-hydrated` says it is done.
function HydrateBox() {
    var ref = useRef(null);
    var _a = useState(false), done = _a[0], setDone = _a[1];
    useEffect(function () {
        var el = ref.current;
        if (!el)
            return;
        var reply = <Markdown id="markdown-hydrate" text={"".concat(agentReply, "\n\n").concat(fallbacks)}/>;
        el.innerHTML = renderToString(reply);
        var before = el.innerHTML;
        var root = hydrateRoot(el, reply);
        // Hydration finishes within a frame or two; the markup must not have changed
        requestAnimationFrame(function () {
            return requestAnimationFrame(function () {
                el.dataset.same = String(el.innerHTML === before);
                setDone(true);
            });
        });
        return function () {
            setTimeout(function () { return root.unmount(); });
        };
    }, []);
    return (<div data-hydrated={done ? "true" : "false"}>
      <div ref={ref}/>
    </div>);
}
export var HydrateProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <HydrateBox />; },
};
