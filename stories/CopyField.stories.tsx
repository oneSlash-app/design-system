import React, { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import CopyField from "../components/copyField";

const meta: Meta<typeof CopyField> = {
  title: "Components/CopyField",
  component: CopyField,
  argTypes: {
    label: { control: "text" },
    value: { control: "text" },
    copyLabel: { control: "text" },
    copiedLabel: { control: "text" },
    mono: { control: "boolean" },
    reveal: { control: "select", options: [undefined, "once"] },
  },
  decorators: [(Story) => <div style={{ width: 420 }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof CopyField>;

export const Default: Story = {
  args: { id: "copyfield-default", label: "Invite link", value: "https://acme.example/invite/4f9c2a" },
};

export const RevealOnce: Story = {
  args: {
    id: "copyfield-reveal",
    label: "API key",
    value: "ak_live_7Hq2xW9mT4vB",
    mono: true,
    reveal: "once",
  },
};

interface ProbeArgs {
  clipboard: "refuse" | "missing" | "accept";
}

// For tests/interactions.spec.ts: stubs navigator.clipboard so the button meets a refusal, no clipboard, or a write that works.
// `writes` counts what reached the clipboard.
function ProbeBox({ clipboard }: ProbeArgs) {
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
    <div style={{ width: 420 }}>
      <CopyField id="copyfield-probe" label="API key" value="ak_live_7Hq2xW9mT4vB" mono />
      <p>
        Writes: <output data-testid="writes">{writes}</output>
      </p>
    </div>
  );
}

export const Probe: StoryObj<ProbeArgs> = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  args: { clipboard: "refuse" },
  render: (args) => <ProbeBox {...args} />,
};
