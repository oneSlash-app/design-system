import React, { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import PeoplePicker, { type PickerPerson } from "../components/peoplePicker";
import TextField from "../components/textField";
import { Stack } from "../components/layout";

const meta: Meta<typeof PeoplePicker> = {
  title: "Components/PeoplePicker",
  component: PeoplePicker,
  decorators: [(Story) => <div style={{ width: 420, minHeight: 200 }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof PeoplePicker>;

const people: PickerPerson[] = [
  { id: "dana", name: "Dana Lee", email: "dana@acme.example", unavailable: "Has access" },
  { id: "ben", name: "Ben Carter", email: "ben@acme.example" },
  { id: "mia", name: "Mia Park", email: "mia@acme.example" },
  { id: "leo", name: "Leo Grant", email: "leo@acme.example" },
  { id: "ana", name: "Ana Silva", email: "ana@acme.example" },
];
const mia = people[2];
const leo = people[3];
const ada: PickerPerson = { id: "ada@example.com", name: "ada@example.com", email: "ada@example.com", isAddress: true };

type DemoProps = Partial<React.ComponentProps<typeof PeoplePicker>> & {
  startValue?: PickerPerson[];
  startQuery?: string;
  /** Puts focus in the field on mount, so the list shows */
  focus?: boolean;
};

function Demo({ startValue = [], startQuery = "", focus = false, ...rest }: DemoProps) {
  const [value, setValue] = useState(startValue);
  const [query, setQuery] = useState(startQuery);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (focus) field.current?.focus();
  }, [focus]);
  return (
    <PeoplePicker
      ref={field}
      id="people-picker-story"
      label="Name or email"
      helperText="They get an email with a link to this report."
      people={people}
      value={value}
      onChange={setValue}
      query={query}
      onQueryChange={setQuery}
      {...rest}
    />
  );
}

// Only people in `people` can be picked
export const Default: Story = {
  render: () => <Demo />,
};

// A chip per person picked. An address that is not a member shows an @ mark in place of a face.
export const Picked: Story = {
  render: () => <Demo allowEmail startValue={[mia, ada]} />,
};

// The first letters open the list. A person who cannot be picked shows greyed, with the reason.
export const ListOpen: Story = {
  render: () => <Demo allowEmail startValue={[mia, ada]} startQuery="le" focus />,
};

// With `allowEmail`, an address that matches no one is a row of its own
export const NewAddress: Story = {
  render: () => <Demo allowEmail emailNote="Not in Acme. They get an invite." startQuery="ada@example.com" focus />,
};

export const NoMatch: Story = {
  render: () => <Demo startQuery="zed" focus />,
};

// After one Backspace in an empty field: focus is on the last chip, and a second press removes it
export const LastChipFocused: Story = {
  render: () => <Demo startValue={[mia, leo]} />,
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>("input");
    input?.focus();
    input?.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }));
  },
};

// The chips wrap, and the field grows
export const ManyPicked: Story = {
  render: () => <Demo allowEmail startValue={[mia, leo, people[1], people[4], ada]} />,
};

export const WithError: Story = {
  render: () => <Demo startValue={[mia]} startQuery="zed" error errorText="Enter the name of a person in Acme, or an email address." />,
};

export const ReadOnly: Story = {
  render: () => <Demo startValue={[mia, leo]} readOnly />,
};

export const Disabled: Story = {
  render: () => <Demo startValue={[mia, leo]} disabled />,
};

// The field box matches TextField: the same height, line and radius
export const BesideTextField: Story = {
  render: () => (
    <Stack gap="medium">
      <Demo placeholder="Type a name" helperText={undefined} />
      <TextField id="people-picker-story-text" label="Message" value="" placeholder="Type a name" onChange={() => {}} />
    </Stack>
  ),
};
