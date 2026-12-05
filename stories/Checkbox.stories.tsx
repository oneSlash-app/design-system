import React, { useLayoutEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Checkbox from "../components/checkBox";

const meta: Meta<typeof Checkbox> = {
  title: "Components/Checkbox",
  component: Checkbox,
  argTypes: {
    label: { control: "text" },
    checked: { control: "boolean" },
    disabled: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {
  args: {
    label: "Accept terms and conditions",
    checked: false,
    disabled: false,
  },
};

export const Checked: Story = {
  args: {
    label: "I agree to the privacy policy",
    checked: true,
    disabled: false,
  },
};

export const Disabled: Story = {
  args: {
    label: "This option is disabled",
    checked: false,
    disabled: true,
  },
};

export const DisabledChecked: Story = {
  args: {
    label: "Disabled and checked",
    checked: true,
    disabled: true,
  },
};

export const NoLabel: Story = {
  args: {
    checked: false,
    disabled: false,
  },
};

// Mixed: the header checkbox of a partly selected list. A press checks it
function IndeterminateExample() {
  const [checked, setChecked] = useState(false);
  return (
    <Checkbox
      label="Select all members"
      secondLabel="2 of 3 selected"
      checked={checked}
      indeterminate
      onChange={setChecked}
    />
  );
}

export const Indeterminate: Story = {
  render: () => <IndeterminateExample />,
};

// For tests/interactions.spec.ts only: the parent never sets `checked`, as when rows that cannot be selected keep the list partly selected
function StaysMixedExample() {
  const [presses, setPresses] = useState(0);
  return (
    <Checkbox
      label="Select all members"
      secondLabel={`Pressed ${presses} times`}
      checked={false}
      indeterminate
      onChange={() => setPresses((n) => n + 1)}
    />
  );
}

export const StaysMixed: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <StaysMixedExample />,
};

// For tests/interactions.spec.ts only: the parent owns `checked` and reads the box through a ref right after
// each render. 'Behind' counts the renders where the box still showed the old value.
function FollowsParentExample() {
  const [checked, setChecked] = useState(false);
  const [behind, setBehind] = useState(0);
  const box = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (box.current && box.current.checked !== checked) setBehind((n) => n + 1);
  }, [checked]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Checkbox ref={box} label="Email me" secondLabel={`Behind ${behind} times`} checked={checked} onChange={setChecked} />
      <button type="button" onClick={() => setChecked((c) => !c)}>Flip</button>
      <button type="button" onClick={() => box.current?.focus()}>Focus the box</button>
    </div>
  );
}

export const FollowsParent: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <FollowsParentExample />,
};
