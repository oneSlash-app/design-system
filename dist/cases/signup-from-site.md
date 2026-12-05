# Sign-up from the site

A visitor pressed a Button on the public site and lands on the app's sign-up page, sometimes with a paid plan already picked.

For: a marketing site, an app

## Do

- Follow the rule 'A site promises only what the app does, in the app's words': 'Sign Up' lands on sign-up, and a picked plan comes with it.
- Follow the case 'Sign-up page' in 'Centered column' for the fields, the errors and the loading Button.
- Open the 'Sign Up' tab, not 'Log In', when the visitor pressed 'Sign Up'.
- Carry the plan in the address, such as '/sign-up?plan=pro', and read it on the sign-up page.
- Put an info line above the form that names the plan, its price and when the person pays: 'You picked Pro, $8.00 per member per month. You pay after a 14-day trial.'
- Put a `Link` 'Change Plan' under that line. It goes back to the pricing section.
- Use the plan names and prices of the case 'Plan picker', word for word.
- Keep the plan when a submit fails, with the line and the fields as they were.
- Show the plan again on the first page after sign-up, so the person sees it was kept.
- Keep the plan in the 'Log In' tab's address too, for a visitor who already has an account.
- Show the plain sign-up for Free, and for a plan the app does not know.
- Carry the plan through a provider's sign-in, such as 'Continue with Google', too.

## Don't

- Do not ask for a card before the account exists.
- Do not drop a picked plan without a word. Say it, or keep it.
- Do not send a 'Sign Up' Button to the login page.
- Do not show a plan line for a plan the app does not have.

## Option: From Sign Up

Use when: The visitor pressed 'Sign Up' on the site.

Uses: `Alert`, `BrandIcon`, `Button`, `Center`, `Form`, `Heading`, `Icon`, `Image`, `Line`, `Paragraph`, `Stack`, `Tab`, `TabsContainer`, `TextField`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Mail } from 'lucide-react';
import Image from 'oneslash-design-system/components/image';
import TabsContainer from 'oneslash-design-system/components/tabsContainer';
import Tab from 'oneslash-design-system/components/tab';
import Form from 'oneslash-design-system/components/form';
import Alert from 'oneslash-design-system/components/alert';
import TextField from 'oneslash-design-system/components/textField';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Heading from 'oneslash-design-system/components/heading';
import Icon from 'oneslash-design-system/components/icon';
import Button from 'oneslash-design-system/components/button';
import Line from 'oneslash-design-system/components/line';
import BrandIcon from 'oneslash-design-system/components/brandIcon';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// The product's mark. A real app passes its own file.
const productMark =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='10' fill='%232f6b4f'/%3E%3Cpath d='M20 9 31 31h-6l-5-11-5 11H9z' fill='%23fff'/%3E%3C/svg%3E";

// A real app passes the router from its framework, such as Next's useRouter().
const router = { push: (url: string) => console.info(`Go to ${url}`) };

// A small check: some text, an @, then some text.
function looksLikeEmail(value: string) {
  return /^[^@\s]+@[^@\s]+$/.test(value);
}

// The visitor pressed 'Sign Up' on the site, which links to '/sign-up', so the page opens on the Sign Up tab.
export default function SignupFromSitePlain() {
  const [name, setName] = useState('Dana Lee');
  const [email, setEmail] = useState('dana@acme.example');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  // The address the link went to. Set once the account request ends, which shows the check-your-email view.
  const [sentTo, setSentTo] = useState('');
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // 'Sent' shows for 2 seconds, then the Button reads 'Send Again'.
  useEffect(() => {
    if (!resent) return;
    const timer = setTimeout(() => setResent(false), 2000);
    return () => clearTimeout(timer);
  }, [resent]);

  function handleSubmit() {
    if (loading) return;
    setError('');
    setNameError('');
    setEmailError('');
    setPasswordError('');
    if (!name.trim()) {
      setNameError('Enter your name.');
      return;
    }
    if (!email.trim()) {
      setEmailError('Enter your email.');
      return;
    }
    if (!looksLikeEmail(email.trim())) {
      setEmailError('Enter an email address, like name@example.com.');
      return;
    }
    if (password.length < 8) {
      setPasswordError('Use at least 8 characters.');
      return;
    }
    setLoading(true);
    const address = email.trim();
    // Stands in for the request to the server.
    // A failed request calls setError with one sentence instead, such as 'Your account was not created. Try again.'
    timer.current = setTimeout(() => {
      // Every address goes on to the same view, so the page never says whether it has an account.
      // The Button stays loading until the view changes.
      setLoading(false);
      setSentTo(address);
    }, 1200);
  }

  function handleSendAgain() {
    // One click sends one email: clicks while it sends or reads 'Sent' do nothing.
    if (resending || resent) return;
    setResending(true);
    // Stands in for the request to the server.
    // A failed request shows an inline error Alert above the Buttons, such as 'The email was not sent. Try again.'
    timer.current = setTimeout(() => {
      setResending(false);
      setResent(true);
    }, 1200);
  }

  // The same view as the 'Check your email' case, in place of the form.
  if (sentTo) {
    return (
      <Center fill>
        <Icon icon={Mail} size="large" color="secondary" />
        <Stack gap="medium">
          <Heading level={1} size="h5">Check your email</Heading>
          <Paragraph tone="secondary" measure="none">We sent a link to {sentTo}. Open it to continue.</Paragraph>
        </Stack>
        <Stack gap="large">
          <Button size="medium" type="secondary" state="enabled" label={resent ? 'Sent' : 'Send Again'} loading={resending} onClickButton={handleSendAgain} />
          <Button size="medium" type="textOnly" state="enabled" label="Back to Login" onClickButton={() => router.push('/login')} />
        </Stack>
      </Center>
    );
  }

  return (
    <Center fill>
      <Image src={productMark} alt="Acme" width={40} height={40} />
      <TabsContainer fill>
        <Tab label="Log In" isSelected={false} href="/login" router={router} onClickTab={() => {}} />
        <Tab label="Sign Up" isSelected onClickTab={() => {}} />
      </TabsContainer>
      <Form aria-label="Sign up" onSubmit={handleSubmit}>
        {error && <Alert type="error" variant="inline" message={error} showCloseButton onClose={() => setError('')} />}
        <TextField id="signup-from-site-name" label="Name" autoComplete="name" value={name} disabled={loading} error={Boolean(nameError)} errorText={nameError} onChange={(e) => { setName(e.target.value); setNameError(''); }} />
        <TextField id="signup-from-site-email" label="Email" type="email" autoComplete="username" value={email} disabled={loading} error={Boolean(emailError)} errorText={emailError} onChange={(e) => { setEmail(e.target.value); setEmailError(''); }} />
        <TextField id="signup-from-site-password" label="Password" type="password" autoComplete="new-password" value={password} disabled={loading} error={Boolean(passwordError)} errorText={passwordError} helperText="Use at least 8 characters." onChange={(e) => { setPassword(e.target.value); setPasswordError(''); }} />
        <Button size="medium" type="primary" state="enabled" label="Sign Up" htmlType="submit" loading={loading} />
      </Form>
      <Line label="or" />
      <Button size="medium" type="secondary" state="enabled" label="Continue with Google" decoIcon={<BrandIcon name="google" />} />
    </Center>
  );
}
```

## Option: With a plan

Use when: The visitor chose a paid plan on the site, such as 'Sign Up for Pro'.

Uses: `Alert`, `BrandIcon`, `Button`, `Center`, `Form`, `Heading`, `Icon`, `Image`, `Line`, `Link`, `Paragraph`, `Stack`, `Tab`, `TabsContainer`, `TextField`, `formatMoney`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Mail } from 'lucide-react';
import Image from 'oneslash-design-system/components/image';
import TabsContainer from 'oneslash-design-system/components/tabsContainer';
import Tab from 'oneslash-design-system/components/tab';
import Form from 'oneslash-design-system/components/form';
import Alert from 'oneslash-design-system/components/alert';
import TextField from 'oneslash-design-system/components/textField';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Heading from 'oneslash-design-system/components/heading';
import Icon from 'oneslash-design-system/components/icon';
import Button from 'oneslash-design-system/components/button';
import Link from 'oneslash-design-system/components/link';
import Line from 'oneslash-design-system/components/line';
import BrandIcon from 'oneslash-design-system/components/brandIcon';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// The product's mark. A real app passes its own file.
const productMark =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='10' fill='%232f6b4f'/%3E%3Cpath d='M20 9 31 31h-6l-5-11-5 11H9z' fill='%23fff'/%3E%3C/svg%3E";

// A real app passes the router from its framework, such as Next's useRouter().
const router = { push: (url: string) => console.info(`Go to ${url}`) };

// The paid plans, with the names and prices of the case 'Plan picker'. A real app reads them from the same place.
// Free needs no line: it is what the plain sign-up gives.
const paidPlans: Record<string, { name: string; price: number }> = {
  pro: { name: 'Pro', price: 8 },
  business: { name: 'Business', price: 16 },
};

const trialDays = 14;

// A small check: some text, an @, then some text.
function looksLikeEmail(value: string) {
  return /^[^@\s]+@[^@\s]+$/.test(value);
}

// `plan` is read from the address, such as '/sign-up?plan=pro'. A plan the app does not know shows the plain sign-up.
// `failOnce` is for tests only: the first request fails, so the plan can be seen to stay.
export default function SignupFromSiteWithPlan({ plan = 'pro', failOnce = false }: { plan?: string; failOnce?: boolean } = {}) {
  const picked = Object.prototype.hasOwnProperty.call(paidPlans, plan) ? paidPlans[plan] : undefined;
  const [name, setName] = useState('Dana Lee');
  const [email, setEmail] = useState('dana@acme.example');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  // The address the link went to. Set once the account request ends, which shows the check-your-email view.
  const [sentTo, setSentTo] = useState('');
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const failNext = useRef(failOnce);

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // 'Sent' shows for 2 seconds, then the Button reads 'Send Again'.
  useEffect(() => {
    if (!resent) return;
    const timer = setTimeout(() => setResent(false), 2000);
    return () => clearTimeout(timer);
  }, [resent]);

  function handleSubmit() {
    if (loading) return;
    setError('');
    setNameError('');
    setEmailError('');
    setPasswordError('');
    if (!name.trim()) {
      setNameError('Enter your name.');
      return;
    }
    if (!email.trim()) {
      setEmailError('Enter your email.');
      return;
    }
    if (!looksLikeEmail(email.trim())) {
      setEmailError('Enter an email address, like name@example.com.');
      return;
    }
    if (password.length < 8) {
      setPasswordError('Use at least 8 characters.');
      return;
    }
    setLoading(true);
    const address = email.trim();
    // Stands in for the request to the server. It sends the plan with the account, so the app starts the trial on it.
    timer.current = setTimeout(() => {
      setLoading(false);
      if (failNext.current) {
        failNext.current = false;
        // The plan line, the plan and the fields stay as they were.
        setError('Your account was not created. Try again.');
        return;
      }
      // Every address goes on to the same view, so the page never says whether it has an account.
      // The Button stays loading until the view changes.
      setSentTo(address);
    }, 1200);
  }

  function handleSendAgain() {
    // One click sends one email: clicks while it sends or reads 'Sent' do nothing.
    if (resending || resent) return;
    setResending(true);
    // Stands in for the request to the server.
    // A failed request shows an inline error Alert above the Buttons, such as 'The email was not sent. Try again.'
    timer.current = setTimeout(() => {
      setResending(false);
      setResent(true);
    }, 1200);
  }

  // The first page after sign-up says the plan again, so the person sees it was kept.
  if (sentTo) {
    return (
      <Center fill>
        <Icon icon={Mail} size="large" color="secondary" />
        <Stack gap="medium">
          <Heading level={1} size="h5">Check your email</Heading>
          <Paragraph tone="secondary" measure="none">We sent a link to {sentTo}. Open it to continue.</Paragraph>
          {picked && <Paragraph tone="secondary" measure="none">{`Your plan is ${picked.name}. The ${trialDays}-day trial starts when you open the link.`}</Paragraph>}
        </Stack>
        <Stack gap="large">
          <Button size="medium" type="secondary" state="enabled" label={resent ? 'Sent' : 'Send Again'} loading={resending} onClickButton={handleSendAgain} />
          <Button size="medium" type="textOnly" state="enabled" label="Back to Login" onClickButton={() => router.push('/login')} />
        </Stack>
      </Center>
    );
  }

  return (
    <Center fill>
      <Image src={productMark} alt="Acme" width={40} height={40} />
      <TabsContainer fill>
        {/* Log In keeps the plan too, for a visitor who already has an account. */}
        <Tab label="Log In" isSelected={false} href={picked ? `/login?plan=${plan}` : '/login'} router={router} onClickTab={() => {}} />
        <Tab label="Sign Up" isSelected onClickTab={() => {}} />
      </TabsContainer>
      {picked && (
        // No card here: the person pays after the trial, once the account exists.
        <Stack gap="small">
          <Alert type="info" variant="inline" message={`You picked ${picked.name}, ${formatMoney(picked.price)} per member per month. You pay after a ${trialDays}-day trial.`} autoDismiss={false} />
          <Link href="/#pricing" size="body2">Change Plan</Link>
        </Stack>
      )}
      <Form aria-label="Sign up" onSubmit={handleSubmit}>
        {error && <Alert type="error" variant="inline" message={error} showCloseButton onClose={() => setError('')} />}
        <TextField id="signup-from-site-name" label="Name" autoComplete="name" value={name} disabled={loading} error={Boolean(nameError)} errorText={nameError} onChange={(e) => { setName(e.target.value); setNameError(''); }} />
        <TextField id="signup-from-site-email" label="Email" type="email" autoComplete="username" value={email} disabled={loading} error={Boolean(emailError)} errorText={emailError} onChange={(e) => { setEmail(e.target.value); setEmailError(''); }} />
        <TextField id="signup-from-site-password" label="Password" type="password" autoComplete="new-password" value={password} disabled={loading} error={Boolean(passwordError)} errorText={passwordError} helperText="Use at least 8 characters." onChange={(e) => { setPassword(e.target.value); setPasswordError(''); }} />
        <Button size="medium" type="primary" state="enabled" label="Sign Up" htmlType="submit" loading={loading} />
      </Form>
      <Line label="or" />
      <Button size="medium" type="secondary" state="enabled" label="Continue with Google" decoIcon={<BrandIcon name="google" />} />
    </Center>
  );
}
```

## Native

On Apple and Android the store page is the site. A plan is bought in the app with the system purchase sheet, after the account exists.
