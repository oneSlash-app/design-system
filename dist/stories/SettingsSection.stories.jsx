import React from "react";
import SettingsSection, { SettingsColumns } from "../components/settingsSection";
import FormField from "../components/formField";
import TextField from "../components/textField";
import Switch from "../components/switch";
import Button from "../components/button";
var meta = {
    title: "Components/SettingsSection",
    component: SettingsSection,
};
export default meta;
export var Sections = {
    render: function () { return (<div style={{ maxWidth: 880 }}>
      <SettingsColumns>
        <SettingsSection id="settings-profile" title="Profile" description="How others see you in Acme.">
          <FormField id="settings-name" label="Name">
            {function (f) { return <TextField id={f.id} aria-describedby={f["aria-describedby"]} value="Dana Lee" onChange={function () { }}/>; }}
          </FormField>
          <FormField id="settings-email" label="Email">
            {function (f) { return <TextField id={f.id} aria-describedby={f["aria-describedby"]} value="dana@acme.example" onChange={function () { }}/>; }}
          </FormField>
        </SettingsSection>
        <SettingsSection id="settings-notifications" title="Notifications" description="Choose what reaches your inbox.">
          <Switch id="settings-mentions" label="Mentions" description="When someone mentions you." checked onChange={function () { }}/>
          <Switch id="settings-digest" label="Weekly digest" checked={false} onChange={function () { }}/>
        </SettingsSection>
      </SettingsColumns>
    </div>); },
};
export var Danger = {
    render: function () { return (<div style={{ maxWidth: 440 }}>
      <SettingsSection id="settings-danger" tone="danger" title="Delete workspace" description="Removes Acme and everything in it. This cannot be undone.">
        <Button type="secondary" color="danger" label="Delete Workspace" state="enabled" size="medium"/>
      </SettingsSection>
    </div>); },
};
