'use client';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Form from '../../components/form';
import FormField from '../../components/formField';
import TextField from '../../components/textField';
import Switch from '../../components/switch';
import Button from '../../components/button';
import TabsContainer from '../../components/tabsContainer';
import Tab from '../../components/tab';
import TabPanel from '../../components/tabPanel';
import SettingsSection, { SettingsColumns } from '../../components/settingsSection';
import { formatMoney } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';
// Four areas or fewer, each named with one short word, so the tabs fit on a phone. Each tab is a page of its own in a real app, so it has an `href`.
var areas = [
    { id: 'profile', label: 'Profile' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'billing', label: 'Billing' },
];
var invoices = ["November 2026, ".concat(formatMoney(24)), "October 2026, ".concat(formatMoney(24)), "September 2026, ".concat(formatMoney(24))];
export default function SettingsPageTopTabs() {
    var _a = useState('profile'), area = _a[0], setArea = _a[1];
    var _b = useState('Dana Lee'), savedName = _b[0], setSavedName = _b[1];
    var _c = useState('Dana Lee'), name = _c[0], setName = _c[1];
    var _d = useState(''), nameError = _d[0], setNameError = _d[1];
    var _e = useState(false), saving = _e[0], setSaving = _e[1];
    var _f = useState(false), saved = _f[0], setSaved = _f[1];
    var _g = useState({ mentions: true, digest: false }), values = _g[0], setValues = _g[1];
    var _h = useState({ mentions: false, digest: false }), busy = _h[0], setBusy = _h[1];
    // A real app passes the router from its framework, such as Next's useRouter(). Here it sets the open area.
    var router = { push: function (url) { return setArea(url.split('/').pop()); } };
    var timers = useRef([]);
    // Cleared before a new 'Saved' starts, so an old timer cannot end it early.
    var savedTimer = useRef();
    // Stops every request and the 'Saved' if the example goes away before they end.
    useEffect(function () { return function () {
        timers.current.forEach(clearTimeout);
        clearTimeout(savedTimer.current);
    }; }, []);
    // A group of fields has one Save Button: `loading`, then 'Saved' for 2 seconds.
    function handleSave() {
        if (saving)
            return;
        if (!name.trim()) {
            setNameError('Enter your name.');
            return;
        }
        setNameError('');
        setSaving(true);
        // Stands in for the request to the server.
        timers.current.push(setTimeout(function () {
            setSavedName(name.trim());
            setName(name.trim());
            setSaving(false);
            setSaved(true);
            clearTimeout(savedTimer.current);
            savedTimer.current = setTimeout(function () { return setSaved(false); }, 2000);
        }, 1200));
    }
    // A switch on its own saves as soon as it changes, and shows nothing when it works.
    function handleSwitch(key, next) {
        setBusy(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[key] = true, _a)));
        });
        setValues(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[key] = next, _a)));
        });
        timers.current.push(setTimeout(function () { return setBusy(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[key] = false, _a)));
        }); }, 900));
    }
    var profile = (<SettingsColumns>
      <SettingsSection id="settings-page-tabs-name" title="Name" description="How people see you in messages and on tasks.">
        <Form aria-label="Name" gap="medium" onSubmit={handleSave}>
          <FormField id="settings-page-tabs-name-field" label="Name" error={nameError}>
            {function (f) { return <TextField id={f.id} aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} value={name} disabled={saving} onChange={function (e) { setName(e.target.value); setNameError(''); setSaved(false); }}/>; }}
          </FormField>
          <Cluster>
            <Button size="medium" type="primary" state={name !== savedName || saving ? 'enabled' : 'disabled'} label={saved ? 'Saved' : 'Save'} htmlType="submit" loading={saving}/>
          </Cluster>
        </Form>
      </SettingsSection>
      <SettingsSection id="settings-page-tabs-email" title="Email" description="Where Acme writes to you.">
        <FormField id="settings-page-tabs-email-field" label="Email" help="Only support can change this. Write to help@acme.example.">
          {function (f) { return <TextField id={f.id} aria-describedby={f['aria-describedby']} value="dana@acme.example" readOnly onChange={function () { }}/>; }}
        </FormField>
      </SettingsSection>
    </SettingsColumns>);
    var notifications = (<SettingsColumns>
      <SettingsSection id="settings-page-tabs-email-alerts" title="Email" description="Sent to dana@acme.example.">
        <Switch id="settings-page-tabs-mentions" label="Mentions" description="An email when someone mentions you." checked={values.mentions} busy={busy.mentions} onChange={function (next) { return handleSwitch('mentions', next); }}/>
        <Switch id="settings-page-tabs-digest" label="Weekly digest" description="A summary of last week, every Monday." checked={values.digest} busy={busy.digest} onChange={function (next) { return handleSwitch('digest', next); }}/>
      </SettingsSection>
    </SettingsColumns>);
    var billing = (<SettingsColumns>
      <SettingsSection id="settings-page-tabs-plan" title="Plan" description="Pro plan, 3 members.">
        <Paragraph size="body2" measure="none">Renews on Dec 1, 2026. Only owners can change the plan.</Paragraph>
      </SettingsSection>
      <SettingsSection id="settings-page-tabs-invoices" title="Invoices" description="The last three months.">
        <List items={invoices} size="body2"/>
      </SettingsSection>
    </SettingsColumns>);
    var panels = { profile: profile, notifications: notifications, billing: billing };
    return (<Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5" id="settings-page-tabs-title">Settings</Heading>
        <TabsContainer aria-labelledby="settings-page-tabs-title">
          {areas.map(function (a) { return (<Tab key={a.id} id={"settings-page-tabs-tab-".concat(a.id)} controls={"settings-page-tabs-panel-".concat(a.id)} label={a.label} href={"/settings/".concat(a.id)} router={router} isSelected={area === a.id} onClickTab={function () { return setArea(a.id); }}/>); })}
        </TabsContainer>
        {/* Every area is in the page. Only the open one shows. */}
        {areas.map(function (a) { return (<TabPanel key={a.id} id={"settings-page-tabs-panel-".concat(a.id)} labelledBy={"settings-page-tabs-tab-".concat(a.id)} selected={area === a.id}>
            {panels[a.id]}
          </TabPanel>); })}
      </Stack>
    </Center>);
}
