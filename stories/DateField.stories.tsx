import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import DateField from "../components/dateField";
import Paragraph from "../components/paragraph";
import { Stack } from "../components/layout";
import { todayIso } from "../internal/date";

const meta: Meta<typeof DateField> = {
  title: "Components/DateField",
  component: DateField,
};

export default meta;
type Story = StoryObj<typeof DateField>;

function ExpiryBox() {
  const [value, setValue] = useState("");
  return (
    <div style={{ maxWidth: "360px" }}>
      <DateField id="expiry" label="Expiry date" value={value} onChange={setValue} min={todayIso()} />
    </div>
  );
}

// A date from today on, typed or picked. The play opens the calendar, so the shots show it open (also at 375px).
export const Expiry: Story = {
  tags: ["shell"],
  render: () => <ExpiryBox />,
  play: async ({ canvasElement }) => {
    (canvasElement.querySelector("#expiry-choose") as HTMLButtonElement | null)?.click();
  },
};

function Birth() {
  const [value, setValue] = useState("1990-04-12");
  return (
    <div style={{ maxWidth: "360px" }}>
      <DateField id="birth" label="Date of birth" value={value} onChange={setValue} max={todayIso()} calendar={false} />
    </div>
  );
}

// Typed only, for a date years away, where paging a calendar would take too long
export const Typed: Story = {
  render: () => <Birth />,
};

// Test-only: an expiry date from today on, and a line that prints the last onChange value
function Probe() {
  const [value, setValue] = useState("");
  const [last, setLast] = useState("(none)");
  const [error, setError] = useState("(none)");
  return (
    <Stack gap="large">
      <DateField
        id="probe"
        label="Expiry date"
        value={value}
        min={todayIso()}
        onChange={(v, detail) => {
          setValue(v);
          setLast(v === "" ? "(empty)" : v);
          setError(detail.error ?? "(null)");
        }}
      />
      <Paragraph>
        Last change: <span data-testid="last">{last}</span>. Error: <span data-testid="error">{error}</span>
      </Paragraph>
    </Stack>
  );
}

export const DateFieldProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Probe />,
};

// Test-only: the field inside a form; the submit prints the value the form's state holds
function FormProbe() {
  const [value, setValue] = useState("");
  const [submitted, setSubmitted] = useState("(none)");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(value === "" ? "(empty)" : value);
      }}
    >
      <Stack gap="large">
        <DateField id="form-date" label="Start date" value={value} onChange={setValue} />
        <button type="submit">Save</button>
        <Paragraph>
          Submitted: <span data-testid="submitted">{submitted}</span>
        </Paragraph>
      </Stack>
    </form>
  );
}

export const DateFieldFormProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <FormProbe />,
};

// Test-only: the field at the bottom of a long page
function LowProbe() {
  const [value, setValue] = useState("");
  return (
    <div>
      <div style={{ height: "1600px" }} />
      <div style={{ maxWidth: "360px" }}>
        <DateField id="low" label="Expiry date" value={value} onChange={setValue} />
      </div>
      <div style={{ height: "400px" }} />
    </div>
  );
}

export const DateFieldLowProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <LowProbe />,
};
