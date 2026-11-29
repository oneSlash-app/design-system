import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import SettingsSection, { SettingsColumns } from "../components/settingsSection";
import FormField from "../components/formField";
import TextField from "../components/textField";
import Switch from "../components/switch";
import Button from "../components/button";

const meta: Meta<typeof SettingsSection> = {
  title: "Components/SettingsSection",
  component: SettingsSection,
};

export default meta;
type Story = StoryObj<typeof SettingsSection>;

export const Sections: Story = {
  render: () => (
    <div style={{ maxWidth: 880 }}>
      <SettingsColumns>
        <SettingsSection id="settings-profile" title="Profile" description="How others see you in Acme.">
          <FormField id="settings-name" label="Name">
            {(f) => <TextField id={f.id} aria-describedby={f["aria-describedby"]} value="Dana Lee" onChange={() => {}} />}
          </FormField>
          <FormField id="settings-email" label="Email">
            {(f) => <TextField id={f.id} aria-describedby={f["aria-describedby"]} value="dana@acme.example" onChange={() => {}} />}
          </FormField>
        </SettingsSection>
        <SettingsSection id="settings-notifications" title="Notifications" description="Choose what reaches your inbox.">
          <Switch id="settings-mentions" label="Mentions" description="When someone mentions you." checked onChange={() => {}} />
          <Switch id="settings-digest" label="Weekly digest" checked={false} onChange={() => {}} />
        </SettingsSection>
      </SettingsColumns>
    </div>
  ),
};

export const Danger: Story = {
  render: () => (
    <div style={{ maxWidth: 440 }}>
      <SettingsSection
        id="settings-danger"
        tone="danger"
        title="Delete workspace"
        description="Removes Acme and everything in it. This cannot be undone."
      >
        <Button type="secondary" color="danger" label="Delete Workspace" state="enabled" size="medium" />
      </SettingsSection>
    </div>
  ),
};
