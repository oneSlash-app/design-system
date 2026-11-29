import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import FormField from "../components/formField";
import TextField from "../components/textField";
import Textarea from "../components/textarea";
import Select from "../components/select";
import RadioGroup from "../components/radioGroup";

const meta: Meta<typeof FormField> = {
  title: "Components/FormField",
  component: FormField,
};

export default meta;
type Story = StoryObj<typeof FormField>;

const plans = [
  { value: "starter", label: "Starter" },
  { value: "team", label: "Team" },
];

const FieldsDemo = () => {
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [plan, setPlan] = useState("team");
  const [contact, setContact] = useState("email");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, width: 360 }}>
      <FormField id="fields-name" label="Workspace name" help="Shown to everyone in the workspace." required>
        {(f) => (
          <TextField id={f.id} aria-describedby={f["aria-describedby"]} value={name} onChange={(e) => setName(e.target.value)} />
        )}
      </FormField>
      <FormField id="fields-about" label="About" help="One or two sentences.">
        {(f) => (
          <Textarea id={f.id} aria-describedby={f["aria-describedby"]} value={about} onChange={(e) => setAbout(e.target.value)} />
        )}
      </FormField>
      <FormField id="fields-plan" label="Plan" help="You can change it later.">
        {(f) => (
          <Select
            id={f.id}
            aria-label="Plan"
            aria-describedby={f["aria-describedby"]}
            options={plans}
            value={plan}
            onChange={(v) => setPlan(v as string)}
          />
        )}
      </FormField>
      <FormField id="fields-contact" label="Contact by" error="Choose how we should reach you.">
        {(f) => (
          <RadioGroup
            id={f.id}
            aria-label="Contact by"
            aria-describedby={f["aria-describedby"]}
            options={[
              { value: "email", label: "Email" },
              { value: "phone", label: "Phone" },
            ]}
            selectedValue={contact}
            onChange={setContact}
          />
        )}
      </FormField>
      <FormField id="fields-slug" label="Address" error="That address is taken." required>
        {(f) => (
          <TextField
            id={f.id}
            aria-describedby={f["aria-describedby"]}
            aria-invalid={f["aria-invalid"]}
            value="acme"
            onChange={() => {}}
          />
        )}
      </FormField>
    </div>
  );
};

export const Fields: Story = {
  render: () => <FieldsDemo />,
};
