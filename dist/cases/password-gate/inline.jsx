'use client';
import { useEffect, useRef, useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Figure from '../../components/figure';
import Image from '../../components/image';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import Form from '../../components/form';
import TextField from '../../components/textField';
import Button from '../../components/button';
import { Stack } from '../../components/layout';
// The example checks nothing real and sends nothing. It accepts one made-up passphrase, 'acme-demo', so you can see both outcomes.
// A real page asks its server. The server checks the password and sets a cookie, and it sends the private content only to a visitor with that cookie. The page never holds the secret.
// A stand-in for a screen. A real page passes its own picture.
var screen = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1280 720'%3E%3Crect width='1280' height='720' fill='%23eef2f6'/%3E%3Crect x='120' y='120' width='460' height='480' rx='24' fill='%23ffffff'/%3E%3Crect x='680' y='120' width='480' height='220' rx='24' fill='%23dfe7ef'/%3E%3Crect x='680' y='380' width='480' height='220' rx='24' fill='%232f6b4f'/%3E%3C/svg%3E";
var PASSPHRASE = 'acme-demo';
export default function PasswordGateInline() {
    var _a = useState(''), password = _a[0], setPassword = _a[1];
    var _b = useState(''), error = _b[0], setError = _b[1];
    var _c = useState(false), checking = _c[0], setChecking = _c[1];
    var _d = useState(false), unlocked = _d[0], setUnlocked = _d[1];
    // A new key remounts the field with focus, so a wrong password leaves the cursor in the field, even after a click on the Button.
    var _e = useState(0), attempt = _e[0], setAttempt = _e[1];
    var timer = useRef();
    var lockAgain = useRef(null);
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    // The field is gone once the work shows, so focus moves to the first control in it.
    useEffect(function () {
        var _a;
        if (unlocked)
            (_a = lockAgain.current) === null || _a === void 0 ? void 0 : _a.focus();
    }, [unlocked]);
    function handleSubmit() {
        if (checking)
            return;
        if (!password.trim()) {
            setError('Enter the password.');
            setAttempt(function (n) { return n + 1; });
            return;
        }
        setError('');
        setChecking(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setChecking(false);
            if (password === PASSPHRASE) {
                setUnlocked(true);
            }
            else {
                setError('That password is not right.');
                setAttempt(function (n) { return n + 1; });
            }
        }, 600);
    }
    var header = (<PageHeader level={1} title="Task threads, a case study" lede="How we moved decisions out of meetings and into the thread where the work happens." facts={[
            { label: 'Role', value: 'Lead designer' },
            { label: 'Team', value: '4 people' },
            { label: 'Year', value: '2026' },
        ]}/>);
    return (<PageShell>
      <Stack gap="giant">
        {/* The summary and the facts stay readable. Only the screens are behind the gate. */}
        <Stack gap="xlarge">
          {header}
          <Paragraph tone="secondary">Decisions were lost in meetings. We moved them into the thread, with one owner for each, and reviews got shorter.</Paragraph>
        </Stack>
        {unlocked ? (<Stack gap="xlarge">
            <Figure crop={16 / 9} caption="The thread for one decision.">
              <Image src={screen} alt="A thread on the left and a note on the right, with the decision marked in green" width={1280} height={720}/>
            </Figure>
            <Stack align="start">
              <Button ref={lockAgain} size="medium" type="secondary" state="enabled" label="Lock Again" onClickButton={function () { setUnlocked(false); setPassword(''); }}/>
            </Stack>
          </Stack>) : (<Surface padding="large">
            <Stack gap="large">
              <Heading level={2} size="h6">This work is behind a password</Heading>
              <Paragraph>
                The screens are shared with the people Dana is talking to. If you do not have the password, <Link href="#contact">ask for it</Link>.
              </Paragraph>
              <Form aria-label="Private work" onSubmit={handleSubmit}>
                <TextField key={attempt} id="password-gate-inline-password" label="Password" type="password" autoComplete="current-password" autoFocus={attempt > 0} value={password} error={Boolean(error)} errorText={error} onChange={function (e) { setPassword(e.target.value); setError(''); }}/>
                <Stack align="start">
                  <Button size="medium" type="primary" state="enabled" label="View Work" htmlType="submit" loading={checking}/>
                </Stack>
              </Form>
            </Stack>
          </Surface>)}
      </Stack>
    </PageShell>);
}
