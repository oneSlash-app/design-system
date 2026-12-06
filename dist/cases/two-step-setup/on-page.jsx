'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Form from '../../components/form';
import TextField from '../../components/textField';
import CodeBlock from '../../components/codeBlock';
import Button from '../../components/button';
import SettingsSection from '../../components/settingsSection';
import { Center, Cluster, Stack } from '../../components/layout';
// Stands in for the server's checks. In this example every password is right except this one,
// and every six digits are right except these.
var wrongPassword = 'incorrect';
var wrongCode = '000000';
// The key the server made for this account. A real app also draws it as a code picture to scan.
var setupKey = 'KR4W 2ZLT MFXG 6ZDF ONSW 45DJ NZTS 4LTB';
// A real app gets the codes once, in the reply to the request, and never again.
var codeSets = [
    ['4f7k-29qm', 'x8dn-51tc', 'm2vw-70hj', 'q9rb-36ls', 't5gz-84pe', 'c1yh-62ka', 'w6nu-93df', 'j3xs-17bv'],
    ['h8cq-40rt', 'b2ml-75wy', 'z9fd-13gn', 'k4tv-68jp', 'n7xa-26se', 'r1hw-59uc', 'd5pk-82zm', 'v3gy-07qb'],
];
var passwordStep = {
    setup: { title: 'Step 1 of 3: Enter your password', line: 'We ask for it so nobody else can change how you log in.', action: 'Continue' },
    'new-codes': { title: 'Get new backup codes', line: 'New codes replace the old ones. The old codes stop working.', action: 'Get New Codes' },
    off: { title: 'Turn off two-step login', line: 'You will log in with your password only. Your backup codes stop working.', action: 'Turn Off' },
};
export default function TwoStepSetupOnPage() {
    // Opens on the last step, as if the person just entered a code from their app. It is on from that moment.
    var _a = useState(true), enabled = _a[0], setEnabled = _a[1];
    var _b = useState('codes'), step = _b[0], setStep = _b[1];
    var _c = useState('setup'), goal = _c[0], setGoal = _c[1];
    var _d = useState(''), password = _d[0], setPassword = _d[1];
    var _e = useState(''), passwordError = _e[0], setPasswordError = _e[1];
    var _f = useState(''), code = _f[0], setCode = _f[1];
    var _g = useState(''), codeError = _g[0], setCodeError = _g[1];
    var _h = useState(false), busy = _h[0], setBusy = _h[1];
    var _j = useState(0), codeSet = _j[0], setCodeSet = _j[1];
    var timer = useRef();
    var stepHeading = useRef(null);
    var passwordField = useRef(null);
    var codeField = useRef(null);
    // The Button that starts each goal, so focus can go back to it.
    var starters = useRef({ setup: null, 'new-codes': null, off: null });
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // Stands in for the request to the server.
    function later(callback) {
        setBusy(true);
        timer.current = setTimeout(function () {
            setBusy(false);
            callback();
        }, 1200);
    }
    // Every step opens with focus on its heading, so a screen reader says where the person is.
    function goTo(next) {
        setStep(next);
        focusNext.current = function () { var _a; return (_a = stepHeading.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function start(next) {
        setGoal(next);
        setPassword('');
        setPasswordError('');
        setCode('');
        setCodeError('');
        goTo('password');
    }
    // The step goes away with its Buttons, so focus goes back to the Button that opened it.
    function handleCancel() {
        if (busy)
            return;
        setStep('idle');
        setPassword('');
        setCode('');
        focusNext.current = function () { var _a; return (_a = starters.current[goal]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function refusePassword(message) {
        setPasswordError(message);
        focusNext.current = function () { var _a; return (_a = passwordField.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function handlePassword() {
        if (busy)
            return;
        if (!password) {
            refusePassword('Enter your password.');
            return;
        }
        setPasswordError('');
        later(function () {
            if (password === wrongPassword) {
                refusePassword('That password is not right. Try again.');
                return;
            }
            setPassword('');
            if (goal === 'setup') {
                goTo('key');
            }
            else if (goal === 'new-codes') {
                setCodeSet(function (n) { return (n + 1) % codeSets.length; });
                goTo('codes');
            }
            else {
                // It is off: the section shows it, so there is no toast. The only Button left takes focus.
                setEnabled(false);
                setStep('idle');
                focusNext.current = function () { var _a; return (_a = starters.current.setup) === null || _a === void 0 ? void 0 : _a.focus(); };
            }
        });
    }
    function refuseCode(message) {
        setCodeError(message);
        focusNext.current = function () { var _a; return (_a = codeField.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function handleCode() {
        if (busy)
            return;
        // A code pasted as '123 456' is fine.
        var digits = code.replace(/\s/g, '');
        if (!/^\d{6}$/.test(digits)) {
            refuseCode('Enter the 6 digits your app shows.');
            return;
        }
        setCodeError('');
        later(function () {
            if (digits === wrongCode) {
                refuseCode('That code is not right. Enter the newest code from your app.');
                return;
            }
            setCode('');
            setEnabled(true);
            goTo('codes');
        });
    }
    // The codes leave the page. Focus goes to the first Button of the section, which now says it is on.
    function handleDone() {
        setStep('idle');
        focusNext.current = function () { var _a; return (_a = starters.current['new-codes']) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    var asking = passwordStep[goal];
    return (<Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Password and login</Heading>
        <SettingsSection title="Password" description="Log in with dana@acme.example and a password.">
          <Paragraph size="body2" measure="none">Last changed on Sep 2, 2026.</Paragraph>
        </SettingsSection>
        <SettingsSection title="Two-step login" description={enabled ? 'On. You enter a code from your authenticator app when you log in.' : 'Off. You log in with your password only.'}>
          {step === 'idle' && !enabled && (<>
              <Paragraph size="body2" measure="none">Add a second step: a 6-digit code from an authenticator app on your phone. Someone who has your password still cannot log in.</Paragraph>
              <Cluster>
                <Button ref={function (el) { starters.current.setup = el; }} size="small" type="secondary" state="enabled" label="Set Up Two-Step Login" onClickButton={function () { return start('setup'); }}/>
              </Cluster>
            </>)}

          {step === 'idle' && enabled && (<Cluster gap="small">
              <Button ref={function (el) { starters.current['new-codes'] = el; }} size="small" type="secondary" state="enabled" label="Get New Backup Codes" onClickButton={function () { return start('new-codes'); }}/>
              <Button ref={function (el) { starters.current.off = el; }} size="small" type="secondary" color="danger" state="enabled" label="Turn Off Two-Step Login" onClickButton={function () { return start('off'); }}/>
            </Cluster>)}

          {step === 'password' && (<Stack gap="medium">
              <Stack gap="small">
                <Heading ref={stepHeading} tabIndex={-1} level={3} size="subtitle1">{asking.title}</Heading>
                <Paragraph tone="secondary" size="body2" measure="none">{asking.line}</Paragraph>
              </Stack>
              <Form aria-label={asking.title} gap="medium" onSubmit={handlePassword}>
                <TextField ref={passwordField} id="two-step-setup-on-page-password" label="Password" type="password" autoComplete="current-password" value={password} disabled={busy} error={Boolean(passwordError)} errorText={passwordError} onChange={function (e) { setPassword(e.target.value); setPasswordError(''); }}/>
                <Cluster gap="small">
                  <Button size="small" type="tertiary" state={busy ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleCancel}/>
                  {/* Turning it off takes something away, so its Button is the danger color and waits for the password. */}
                  <Button size="small" type="primary" color={goal === 'off' ? 'danger' : 'default'} state={goal === 'off' && !password ? 'disabled' : 'enabled'} label={asking.action} htmlType="submit" loading={busy}/>
                </Cluster>
              </Form>
            </Stack>)}

          {step === 'key' && (<Stack gap="medium">
              <Stack gap="small">
                <Heading ref={stepHeading} tabIndex={-1} level={3} size="subtitle1">Step 2 of 3: Add Acme to your authenticator app</Heading>
                {/* A real app shows the code picture here, beside the key. The key stays: not everyone can scan. */}
                <Paragraph tone="secondary" size="body2" measure="none">Open the app, add an account and type this key. Then enter the code the app shows.</Paragraph>
              </Stack>
              {/* A block, not a one-line field: the whole key shows on a phone, where a field would cut it off. Copy takes all of it. */}
              <CodeBlock id="two-step-setup-on-page-key" label="Setup key" code={setupKey} wrap/>
              <Form aria-label="Enter the code from your app" gap="medium" onSubmit={handleCode}>
                <TextField ref={codeField} id="two-step-setup-on-page-code" label="6-digit code" autoComplete="one-time-code" inputMode="numeric" value={code} disabled={busy} error={Boolean(codeError)} errorText={codeError} helperText="The app shows a new code every 30 seconds." onChange={function (e) { setCode(e.target.value); setCodeError(''); }}/>
                <Cluster gap="small">
                  <Button size="small" type="tertiary" state={busy ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleCancel}/>
                  <Button size="small" type="primary" state="enabled" label="Turn On" htmlType="submit" loading={busy}/>
                </Cluster>
              </Form>
            </Stack>)}

          {step === 'codes' && (<Stack gap="medium">
              <Stack gap="small">
                <Heading ref={stepHeading} tabIndex={-1} level={3} size="subtitle1">{goal === 'setup' ? 'Step 3 of 3: Save your backup codes' : 'Save your new backup codes'}</Heading>
                <Paragraph tone="secondary" size="body2" measure="none">Each code logs you in once when you do not have your phone. Keep them somewhere safe, such as a password manager.</Paragraph>
              </Stack>
              <CodeBlock id="two-step-setup-on-page-codes" label="Backup codes" code={codeSets[codeSet].join('\n')}/>
              <Paragraph size="body2" measure="none">Copy them now. You will not see them again.</Paragraph>
              <Cluster>
                <Button size="small" type="primary" state="enabled" label="Done" onClickButton={handleDone}/>
              </Cluster>
            </Stack>)}
        </SettingsSection>
      </Stack>
    </Center>);
}
