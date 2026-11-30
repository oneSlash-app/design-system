import React, { useEffect, useRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import type { Meta, StoryObj } from "@storybook/react";
import Markdown from "../components/markdown";

const meta: Meta<typeof Markdown> = {
  title: "Components/Markdown",
  component: Markdown,
  argTypes: {
    text: { control: "text" },
    headingLevel: { control: "inline-radio", options: [2, 3] },
    size: { control: "inline-radio", options: ["body1", "body2"] },
  },
  decorators: [(Story) => <div style={{ width: 560, maxWidth: "100%" }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof Markdown>;

const agentReply = `# Export your projects

You can export **every project** as a CSV file. The [export guide](https://acme.example/docs/exports) lists each column.

1. Open **Settings** and pick *Exports*.
2. Choose what goes in the file:
   - Members and their roles
   - Invoices from the last year
3. Select \`Export\`. The file arrives by email within a few minutes.

\`\`\`ts
const res = await fetch('https://api.acme.example/v1/exports?format=csv&include=members,invoices,comments,attachments');
\`\`\`

---

Questions? Write to [help@acme.example](mailto:help@acme.example).`;

// Shot at 1024 and 375 (the "shell" tag): the long line scrolls inside the code block, never the page
export const AgentReply: Story = {
  tags: ["shell"],
  args: { id: "markdown-reply", text: agentReply },
};

const fallbacks = `## What did not render

| Plan | Price |
| --- | ---: |
| Free | $0 |
| Pro | $12 |

![A chart of exports by week](https://acme.example/chart.png)

<script>alert('hi')</script> <b>raw HTML shows as text</b>

[A link that runs a script](javascript:alert(1)) prints its words with no link.

> A quote reads as its text.`;

// A table is a code block named Table, an image its alt text, and HTML and an unsafe link are text
export const Fallbacks: Story = {
  tags: ["shell"],
  args: { id: "markdown-fallbacks", text: fallbacks },
};

// A reply still streaming: the fence is not closed yet, so the code runs to the end
export const Streaming: Story = {
  tags: ["shell"],
  args: {
    id: "markdown-streaming",
    text: "Add the client, then call it:\n\n```ts\nimport { Acme } from 'acme';\n\nconst acme = new Acme({ key: process.env.ACME_KEY });\nawait acme.exports.cre",
  },
};

// Test-only: the server markup is put on the page, then React hydrates it. `data-hydrated` says it is done.
function HydrateBox() {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reply = <Markdown id="markdown-hydrate" text={`${agentReply}\n\n${fallbacks}`} />;
    el.innerHTML = renderToString(reply);
    const before = el.innerHTML;
    const root = hydrateRoot(el, reply);
    // Hydration finishes within a frame or two; the markup must not have changed
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        el.dataset.same = String(el.innerHTML === before);
        setDone(true);
      }),
    );
    return () => {
      setTimeout(() => root.unmount());
    };
  }, []);
  return (
    <div data-hydrated={done ? "true" : "false"}>
      <div ref={ref} />
    </div>
  );
}

export const HydrateProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <HydrateBox />,
};
