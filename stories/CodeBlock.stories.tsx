import React, { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import CodeBlock from "../components/codeBlock";
import Surface from "../components/surface";

const meta: Meta<typeof CodeBlock> = {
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
  decorators: [(Story) => <div style={{ width: 520, maxWidth: "100%" }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof CodeBlock>;

export const Short: Story = {
  args: {
    id: "codeblock-short",
    label: "button.tsx",
    language: "tsx",
    code: `import { Tag } from 'oneslash-design-system';

export function Status() {
  return <Tag label="Paid" />;
}`,
  },
};

const longLine = `curl -X POST 'https://api.acme.example/v1/projects/4f9c2a/exports?format=csv&include=members,invoices,comments,attachments&from=2026-01-01&to=2026-11-16&timezone=America/Los_Angeles' -H 'Authorization: Bearer example-token-123'`;

// Shot at 375px (the "phone" tag): the line scrolls inside its named region, never the page
export const LongLine: Story = {
  tags: ["phone"],
  args: { id: "codeblock-long-line", label: "Install command", language: "bash", code: longLine },
};

// Five lines tall; the rest scrolls inside the block, and Copy takes all of it
export const MaxRows: Story = {
  args: {
    id: "codeblock-max-rows",
    label: "Tool result",
    wrap: true,
    maxRows: 5,
    code: Array.from({ length: 12 }, (_, i) => `Row ${i + 1}: read file ${i + 1} of 12`).join("\n"),
  },
};

interface ProbeArgs {
  clipboard: "refuse" | "missing" | "accept";
  wrap?: boolean;
}

// For tests/interactions.spec.ts: a 300-character line, and a stubbed navigator.clipboard that refuses, is missing or accepts.
// `writes` counts what reached the clipboard.
function ProbeBox({ clipboard, wrap }: ProbeArgs) {
  const [writes, setWrites] = useState(0);
  useEffect(() => {
    const original = Object.getOwnPropertyDescriptor(Navigator.prototype, "clipboard");
    const stub =
      clipboard === "missing"
        ? undefined
        : {
            writeText: (_text: string) => {
              if (clipboard === "refuse") return Promise.reject(new DOMException("Denied", "NotAllowedError"));
              setWrites((n) => n + 1);
              return Promise.resolve();
            },
          };
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: stub });
    return () => {
      delete (navigator as unknown as Record<string, unknown>).clipboard;
      if (original) Object.defineProperty(Navigator.prototype, "clipboard", original);
    };
  }, [clipboard]);
  return (
    <div>
      <CodeBlock id="codeblock-probe" label="Install command" language="bash" code={"x".repeat(300)} wrap={wrap} />
      <p>
        Writes: <output data-testid="writes">{writes}</output>
      </p>
    </div>
  );
}

export const Probe: StoryObj<ProbeArgs> = {
  tags: ["!dev", "!autodocs", "test-only"],
  args: { clipboard: "accept", wrap: false },
  render: (args) => <ProbeBox {...args} />,
};

// On a panel the code's own colour is close to the one around it: `framed` draws its edge.
export const Framed: Story = {
  render: () => (
    <Surface tone="panel">
      <CodeBlock id="codeblock-framed" label="Backup codes" framed code={["4821-7730", "1193-0456", "6620-9184"].join("\n")} />
    </Surface>
  ),
};
