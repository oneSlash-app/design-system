import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import SettingsSection, { SettingsColumns, SettingsLayout } from "../components/settingsSection";
import FormField from "../components/formField";
import TextField from "../components/textField";
import Switch from "../components/switch";
import Button from "../components/button";
import Paragraph from "../components/paragraph";
import Navigation, { NavigationGroup } from "../components/navigation";
import MenuItem from "../components/menuItem";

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

// At 375px only the nav shows until an item is chosen, then only the content and a back Button (tests/interactions.spec.ts checks it).
function LayoutProbe({ initialOpen = false }: { initialOpen?: boolean }) {
  const [open, setOpen] = React.useState(initialOpen);
  return (
    <SettingsLayout
      showContent={open}
      back={<Button type="tertiary" size="small" state="enabled" label="Back to Settings" onClickButton={() => setOpen(false)} />}
      nav={
        <Navigation aria-label="Settings">
          <NavigationGroup label="Account">
            <MenuItem label="Profile" iconName="User" role="button" aria-current={open ? "page" : undefined} onClick={() => setOpen(true)} />
          </NavigationGroup>
        </Navigation>
      }
    >
      <SettingsSection title="Profile" description="How others see you in Acme.">
        <Paragraph>Dana Lee</Paragraph>
      </SettingsSection>
    </SettingsLayout>
  );
}

export const Layout: Story = {
  render: () => <LayoutProbe />,
};

// For tests/interactions.spec.ts only: under StrictMode the mount effect runs twice, and a load at 375px must still focus nothing
export const LayoutStrictMode: StoryObj<{ initialOpen: boolean }> = {
  tags: ["!dev", "!autodocs", "test-only"],
  args: { initialOpen: false },
  render: (args) => (
    <React.StrictMode>
      <LayoutProbe {...args} />
    </React.StrictMode>
  ),
};
