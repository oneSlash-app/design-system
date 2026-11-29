import React from "react";
import SettingsSection, { SettingsColumns, SettingsLayout } from "../components/settingsSection";
import FormField from "../components/formField";
import TextField from "../components/textField";
import Switch from "../components/switch";
import Button from "../components/button";
import Paragraph from "../components/paragraph";
import Navigation, { NavigationGroup } from "../components/navigation";
import MenuItem from "../components/menuItem";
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
// At 375px only the nav shows until an item is chosen, then only the content and a back Button (tests/interactions.spec.ts checks it).
function LayoutProbe(_a) {
    var _b = _a.initialOpen, initialOpen = _b === void 0 ? false : _b;
    var _c = React.useState(initialOpen), open = _c[0], setOpen = _c[1];
    return (<SettingsLayout showContent={open} back={<Button type="tertiary" size="small" state="enabled" label="Back to Settings" onClickButton={function () { return setOpen(false); }}/>} nav={<Navigation aria-label="Settings">
          <NavigationGroup label="Account">
            <MenuItem label="Profile" iconName="User" role="button" aria-current={open ? "page" : undefined} onClick={function () { return setOpen(true); }}/>
          </NavigationGroup>
        </Navigation>}>
      <SettingsSection title="Profile" description="How others see you in Acme.">
        <Paragraph>Dana Lee</Paragraph>
      </SettingsSection>
    </SettingsLayout>);
}
export var Layout = {
    render: function () { return <LayoutProbe />; },
};
// For tests/interactions.spec.ts only: under StrictMode the mount effect runs twice, and a load at 375px must still focus nothing
export var LayoutStrictMode = {
    tags: ["!dev", "!autodocs", "test-only"],
    args: { initialOpen: false },
    render: function (args) { return (<React.StrictMode>
      <LayoutProbe {...args}/>
    </React.StrictMode>); },
};
