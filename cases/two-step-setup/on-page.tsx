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

// What the password step leads to: the setup, a new set of backup codes, or turning the second step off.
type Goal = 'setup' | 'new-codes' | 'off';
type Step = 'idle' | 'password' | 'key' | 'codes';
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// Stands in for the server's checks. In this example every password is right except this one,
// and every six digits are right except these.
const wrongPassword = 'incorrect';
const wrongCode = '000000';

// The key the server made for this account. A real app also draws it as a code picture to scan.
const setupKey = 'KR4W 2ZLT MFXG 6ZDF ONSW 45DJ NZTS 4LTB';

// A real app gets the codes once, in the reply to the request, and never again.
const codeSets = [
  ['4f7k-29qm', 'x8dn-51tc', 'm2vw-70hj', 'q9rb-36ls', 't5gz-84pe', 'c1yh-62ka', 'w6nu-93df', 'j3xs-17bv'],
  ['h8cq-40rt', 'b2ml-75wy', 'z9fd-13gn', 'k4tv-68jp', 'n7xa-26se', 'r1hw-59uc', 'd5pk-82zm', 'v3gy-07qb'],
];

const passwordStep = {
  setup: { title: 'Step 1 of 3: Enter your password', line: 'We ask for it so nobody else can change how you log in.', action: 'Continue' },
  'new-codes': { title: 'Get new backup codes', line: 'New codes replace the old ones. The old codes stop working.', action: 'Get New Codes' },
  off: { title: 'Turn off two-step login', line: 'You will log in with your password only. Your backup codes stop working.', action: 'Turn Off' },
};

export default function TwoStepSetupOnPage() {
  // Opens on the last step, as if the person just entered a code from their app. It is on from that moment.
  const [enabled, setEnabled] = useState(true);
  const [step, setStep] = useState<Step>('codes');
  const [goal, setGoal] = useState<Goal>('setup');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [busy, setBusy] = useState(false);
  const [codeSet, setCodeSet] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const passwordField = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const codeField = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  // The Button that starts each goal, so focus can go back to it.
  const starters = useRef<Record<Goal, Focusable>>({ setup: null, 'new-codes': null, off: null });
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // Stands in for the request to the server.
  function later(callback: () => void) {
    setBusy(true);
    timer.current = setTimeout(() => {
      setBusy(false);
      callback();
    }, 1200);
  }

  // Every step opens with focus on its heading, so a screen reader says where the person is.
  function goTo(next: Step) {
    setStep(next);
    focusNext.current = () => stepHeading.current?.focus();
  }

  function start(next: Goal) {
    setGoal(next);
    setPassword('');
    setPasswordError('');
    setCode('');
    setCodeError('');
    goTo('password');
  }

  // The step goes away with its Buttons, so focus goes back to the Button that opened it.
  function handleCancel() {
    if (busy) return;
    setStep('idle');
    setPassword('');
    setCode('');
    focusNext.current = () => starters.current[goal]?.focus();
  }

  function refusePassword(message: string) {
    setPasswordError(message);
    focusNext.current = () => passwordField.current?.focus();
  }

  function handlePassword() {
    if (busy) return;
    if (!password) {
      refusePassword('Enter your password.');
      return;
    }
    setPasswordError('');
    later(() => {
      if (password === wrongPassword) {
        refusePassword('That password is not right. Try again.');
        return;
      }
      setPassword('');
      if (goal === 'setup') {
        goTo('key');
      } else if (goal === 'new-codes') {
        setCodeSet((n) => (n + 1) % codeSets.length);
        goTo('codes');
      } else {
        // It is off: the section shows it, so there is no toast. The only Button left takes focus.
        setEnabled(false);
        setStep('idle');
        focusNext.current = () => starters.current.setup?.focus();
      }
    });
  }

  function refuseCode(message: string) {
    setCodeError(message);
    focusNext.current = () => codeField.current?.focus();
  }

  function handleCode() {
    if (busy) return;
    // A code pasted as '123 456' is fine.
    const digits = code.replace(/\s/g, '');
    if (!/^\d{6}$/.test(digits)) {
      refuseCode('Enter the 6 digits your app shows.');
      return;
    }
    setCodeError('');
    later(() => {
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
    focusNext.current = () => starters.current['new-codes']?.focus();
  }

  const asking = passwordStep[goal];

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Password and login</Heading>
        <SettingsSection title="Password" description="Log in with dana@acme.example and a password.">
          <Paragraph size="body2" measure="none">Last changed on Sep 2, 2026.</Paragraph>
        </SettingsSection>
        <SettingsSection
          title="Two-step login"
          description={enabled ? 'On. You enter a code from your authenticator app when you log in.' : 'Off. You log in with your password only.'}
        >
          {step === 'idle' && !enabled && (
            <>
              <Paragraph size="body2" measure="none">Add a second step: a 6-digit code from an authenticator app on your phone. Someone who has your password still cannot log in.</Paragraph>
              <Cluster>
                <Button ref={(el) => { starters.current.setup = el; }} size="small" type="secondary" state="enabled" label="Set Up Two-Step Login" onClickButton={() => start('setup')} />
              </Cluster>
            </>
          )}

          {step === 'idle' && enabled && (
            <Cluster gap="small">
              <Button ref={(el) => { starters.current['new-codes'] = el; }} size="small" type="secondary" state="enabled" label="Get New Backup Codes" onClickButton={() => start('new-codes')} />
              <Button ref={(el) => { starters.current.off = el; }} size="small" type="secondary" color="danger" state="enabled" label="Turn Off Two-Step Login" onClickButton={() => start('off')} />
            </Cluster>
          )}

          {step === 'password' && (
            <Stack gap="medium">
              <Stack gap="small">
                <Heading ref={stepHeading} tabIndex={-1} level={3} size="subtitle1">{asking.title}</Heading>
                <Paragraph tone="secondary" size="body2" measure="none">{asking.line}</Paragraph>
              </Stack>
              <Form aria-label={asking.title} gap="medium" onSubmit={handlePassword}>
                <TextField ref={passwordField} id="two-step-setup-on-page-password" label="Password" type="password" autoComplete="current-password" value={password} disabled={busy} error={Boolean(passwordError)} errorText={passwordError} onChange={(e) => { setPassword(e.target.value); setPasswordError(''); }} />
                <Cluster gap="small">
                  <Button size="small" type="tertiary" state={busy ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleCancel} />
                  {/* Turning it off takes something away, so its Button is the danger color and waits for the password. */}
                  <Button size="small" type="primary" color={goal === 'off' ? 'danger' : 'default'} state={goal === 'off' && !password ? 'disabled' : 'enabled'} label={asking.action} htmlType="submit" loading={busy} />
                </Cluster>
              </Form>
            </Stack>
          )}

          {step === 'key' && (
            <Stack gap="medium">
              <Stack gap="small">
                <Heading ref={stepHeading} tabIndex={-1} level={3} size="subtitle1">Step 2 of 3: Add Acme to your authenticator app</Heading>
                {/* A real app shows the code picture here, beside the key. The key stays: not everyone can scan. */}
                <Paragraph tone="secondary" size="body2" measure="none">Open the app, add an account and type this key. Then enter the code the app shows.</Paragraph>
              </Stack>
              {/* A block, not a one-line field: the whole key shows on a phone, where a field would cut it off. Copy takes all of it. */}
              <CodeBlock id="two-step-setup-on-page-key" label="Setup key" code={setupKey} wrap />
              <Form aria-label="Enter the code from your app" gap="medium" onSubmit={handleCode}>
                <TextField ref={codeField} id="two-step-setup-on-page-code" label="6-digit code" autoComplete="one-time-code" inputMode="numeric" value={code} disabled={busy} error={Boolean(codeError)} errorText={codeError} helperText="The app shows a new code every 30 seconds." onChange={(e) => { setCode(e.target.value); setCodeError(''); }} />
                <Cluster gap="small">
                  <Button size="small" type="tertiary" state={busy ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleCancel} />
                  <Button size="small" type="primary" state="enabled" label="Turn On" htmlType="submit" loading={busy} />
                </Cluster>
              </Form>
            </Stack>
          )}

          {step === 'codes' && (
            <Stack gap="medium">
              <Stack gap="small">
                <Heading ref={stepHeading} tabIndex={-1} level={3} size="subtitle1">{goal === 'setup' ? 'Step 3 of 3: Save your backup codes' : 'Save your new backup codes'}</Heading>
                <Paragraph tone="secondary" size="body2" measure="none">Each code logs you in once when you do not have your phone. Keep them somewhere safe, such as a password manager.</Paragraph>
              </Stack>
              <CodeBlock id="two-step-setup-on-page-codes" label="Backup codes" code={codeSets[codeSet].join('\n')} />
              <Paragraph size="body2" measure="none">Copy them now. You will not see them again.</Paragraph>
              <Cluster>
                <Button size="small" type="primary" state="enabled" label="Done" onClickButton={handleDone} />
              </Cluster>
            </Stack>
          )}
        </SettingsSection>
      </Stack>
    </Center>
  );
}
