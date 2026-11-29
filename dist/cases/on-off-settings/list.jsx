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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Switch from '../../components/switch';
import SettingsSection from '../../components/settingsSection';
import { Center, Stack } from '../../components/layout';
var failedMessage = 'Could not save. Try again.';
var emailSettings = [
    { id: 'mentions', label: 'Mentions', description: 'An email when someone mentions you.', on: true },
    { id: 'replies', label: 'Replies', description: 'An email when someone replies to your message.', on: true },
    { id: 'digest', label: 'Weekly digest', description: 'A summary of last week, every Monday.', on: false },
];
// Stands in for a connection that is down: this one never saves.
var appSettings = [
    { id: 'slack', label: 'Slack digest', description: 'Post the weekly digest in #general.', on: false, fails: true },
    { id: 'push', label: 'Push on your phone', description: 'Mentions and replies, while the app is closed.', on: true },
];
var everySetting = __spreadArray(__spreadArray([], emailSettings, true), appSettings, true);
export default function OnOffSettingsList() {
    var _a = useState(function () { return Object.fromEntries(everySetting.map(function (s) { return [s.id, s.on]; })); }), values = _a[0], setValues = _a[1];
    var _b = useState({}), busy = _b[0], setBusy = _b[1];
    // Opens on a failed save, as if the person just turned Slack digest on.
    var _c = useState({ slack: failedMessage }), errors = _c[0], setErrors = _c[1];
    var timers = useRef({});
    // Stops every request if the example goes away before they end.
    useEffect(function () { return function () { return Object.values(timers.current).forEach(clearTimeout); }; }, []);
    // Saves as soon as it changes. Nothing shows when it works. When it fails, the switch goes back and says why.
    function handleChange(setting, next) {
        setErrors(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[setting.id] = '', _a)));
        });
        setBusy(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[setting.id] = true, _a)));
        });
        setValues(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[setting.id] = next, _a)));
        });
        // Stands in for the request to the server.
        timers.current[setting.id] = setTimeout(function () {
            setBusy(function (current) {
                var _a;
                return (__assign(__assign({}, current), (_a = {}, _a[setting.id] = false, _a)));
            });
            if (setting.fails) {
                setValues(function (current) {
                    var _a;
                    return (__assign(__assign({}, current), (_a = {}, _a[setting.id] = !next, _a)));
                });
                setErrors(function (current) {
                    var _a;
                    return (__assign(__assign({}, current), (_a = {}, _a[setting.id] = failedMessage, _a)));
                });
            }
        }, 900);
    }
    function renderSwitch(setting) {
        return (<Switch key={setting.id} id={"on-off-settings-".concat(setting.id)} label={setting.label} description={setting.description} checked={values[setting.id]} busy={Boolean(busy[setting.id])} error={errors[setting.id] || undefined} onChange={function (next) { return handleChange(setting, next); }}/>);
    }
    return (<Center width="page">
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Notifications</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Each switch saves as soon as you change it.</Paragraph>
        </Stack>
        <SettingsSection title="Email" description="Sent to dana@acme.example.">
          {emailSettings.map(renderSwitch)}
        </SettingsSection>
        <SettingsSection title="Apps" description="Where else Acme tells you.">
          {appSettings.map(renderSwitch)}
        </SettingsSection>
      </Stack>
    </Center>);
}
