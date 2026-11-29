import React, { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Switch from "../components/switch";
import Paragraph from "../components/paragraph";

const meta: Meta<typeof Switch> = {
  title: "Components/Switch",
  component: Switch,
  argTypes: {
    label: { control: "text" },
    description: { control: "text" },
    checked: { control: "boolean" },
    disabled: { control: "boolean" },
    busy: { control: "boolean" },
    error: { control: "text" },
  },
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof Switch>;

const SwitchWrapper = (args: any) => {
  const [checked, setChecked] = useState(!!args.checked);
  return <Switch {...args} checked={checked} onChange={setChecked} />;
};

export const Default: Story = {
  render: (args) => <SwitchWrapper {...args} />,
  args: { id: "switch-default", label: "Email alerts", checked: true },
};

export const WithDescription: Story = {
  render: (args) => <SwitchWrapper {...args} />,
  args: {
    id: "switch-description",
    label: "Weekly summary",
    description: "A short email every Monday with last week's activity.",
    checked: false,
  },
};

export const Busy: Story = {
  render: (args) => <SwitchWrapper {...args} />,
  args: { id: "switch-busy", label: "Email alerts", checked: true, busy: true },
};

export const Error: Story = {
  render: (args) => <SwitchWrapper {...args} />,
  args: {
    id: "switch-error",
    label: "Email alerts",
    checked: false,
    error: "Could not save. Try again.",
  },
};

export const Disabled: Story = {
  render: (args) => <SwitchWrapper {...args} />,
  args: { id: "switch-disabled", label: "Email alerts", checked: true, disabled: true },
};

interface ProbeArgs {
  fails: boolean;
}

// For tests/interactions.spec.ts: the parent sets `busy`, then keeps the new value or, when `fails`,
// puts `checked` back and sets `error`. The Switch itself stays controlled.
function ProbeBox({ fails }: ProbeArgs) {
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [calls, setCalls] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const change = (next: boolean) => {
    setCalls((n) => n + 1);
    setError(undefined);
    setBusy(true);
    setChecked(next);
    timer.current = setTimeout(() => {
      setBusy(false);
      if (fails) {
        setChecked(!next);
        setError("Could not save. Try again.");
      }
    }, 300);
  };
  return (
    <div style={{ width: 360 }}>
      <Switch id="probe-switch" label="Email alerts" checked={checked} busy={busy} error={error} onChange={change} />
      <Paragraph>
        Calls: <output data-testid="calls">{calls}</output>
      </Paragraph>
    </div>
  );
}

export const Probe: StoryObj<ProbeArgs> = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  args: { fails: false },
  render: (args) => <ProbeBox {...args} />,
};
