'use client';
import { useEffect, useRef, useState } from 'react';
import { Mail } from 'lucide-react';
import Image from '../../components/image';
import TabsContainer from '../../components/tabsContainer';
import Tab from '../../components/tab';
import Form from '../../components/form';
import Alert from '../../components/alert';
import TextField from '../../components/textField';
import Paragraph from '../../components/paragraph';
import Heading from '../../components/heading';
import Icon from '../../components/icon';
import Button from '../../components/button';
import Link from '../../components/link';
import Line from '../../components/line';
import BrandIcon from '../../components/brandIcon';
import { formatMoney } from '../../components/formatNumber';
import { Center, Stack } from '../../components/layout';
// The product's mark. A real app passes its own file.
const productMark = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='10' fill='%232f6b4f'/%3E%3Cpath d='M20 9 31 31h-6l-5-11-5 11H9z' fill='%23fff'/%3E%3C/svg%3E";
// A real app passes the router from its framework, such as Next's useRouter().
const router = { push: (url) => console.info(`Go to ${url}`) };
// The paid plans, with the names and prices of the case 'Plan picker'. A real app reads them from the same place.
// Free needs no line: it is what the plain sign-up gives.
const paidPlans = {
    pro: { name: 'Pro', price: 8 },
    business: { name: 'Business', price: 16 },
};
const trialDays = 14;
// A small check: some text, an @, then some text.
function looksLikeEmail(value) {
    return /^[^@\s]+@[^@\s]+$/.test(value);
}
// `plan` is read from the address, such as '/sign-up?plan=pro'. A plan the app does not know shows the plain sign-up.
// `failOnce` is for tests only: the first request fails, so the plan can be seen to stay.
export default function SignupFromSiteWithPlan({ plan = 'pro', failOnce = false } = {}) {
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
    const timer = useRef();
    const failNext = useRef(failOnce);
    // Stops the request if the example goes away before it ends.
    useEffect(() => () => clearTimeout(timer.current), []);
    // 'Sent' shows for 2 seconds, then the Button reads 'Send Again'.
    useEffect(() => {
        if (!resent)
            return;
        const timer = setTimeout(() => setResent(false), 2000);
        return () => clearTimeout(timer);
    }, [resent]);
    function handleSubmit() {
        if (loading)
            return;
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
        if (resending || resent)
            return;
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
        return (<Center fill>
        <Icon icon={Mail} size="large" color="secondary"/>
        <Stack gap="medium">
          <Heading level={1} size="h5">Check your email</Heading>
          <Paragraph tone="secondary" measure="none">We sent a link to {sentTo}. Open it to continue.</Paragraph>
          {picked && <Paragraph tone="secondary" measure="none">{`Your plan is ${picked.name}. The ${trialDays}-day trial starts when you open the link.`}</Paragraph>}
        </Stack>
        <Stack gap="large">
          <Button size="medium" type="secondary" state="enabled" label={resent ? 'Sent' : 'Send Again'} loading={resending} onClickButton={handleSendAgain}/>
          <Button size="medium" type="textOnly" state="enabled" label="Back to Login" onClickButton={() => router.push('/login')}/>
        </Stack>
      </Center>);
    }
    return (<Center fill>
      <Image src={productMark} alt="Acme" width={40} height={40}/>
      <TabsContainer fill>
        {/* Log In keeps the plan too, for a visitor who already has an account. */}
        <Tab label="Log In" isSelected={false} href={picked ? `/login?plan=${plan}` : '/login'} router={router} onClickTab={() => { }}/>
        <Tab label="Sign Up" isSelected onClickTab={() => { }}/>
      </TabsContainer>
      {picked && (
        // No card here: the person pays after the trial, once the account exists.
        <Stack gap="small">
          <Alert type="info" variant="inline" message={`You picked ${picked.name}, ${formatMoney(picked.price)} per member per month. You pay after a ${trialDays}-day trial.`} autoDismiss={false}/>
          <Link href="/#pricing" size="body2">Change Plan</Link>
        </Stack>)}
      <Form aria-label="Sign up" onSubmit={handleSubmit}>
        {error && <Alert type="error" variant="inline" message={error} showCloseButton onClose={() => setError('')}/>}
        <TextField id="signup-from-site-name" label="Name" autoComplete="name" value={name} disabled={loading} error={Boolean(nameError)} errorText={nameError} onChange={(e) => { setName(e.target.value); setNameError(''); }}/>
        <TextField id="signup-from-site-email" label="Email" type="email" autoComplete="username" value={email} disabled={loading} error={Boolean(emailError)} errorText={emailError} onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}/>
        <TextField id="signup-from-site-password" label="Password" type="password" autoComplete="new-password" value={password} disabled={loading} error={Boolean(passwordError)} errorText={passwordError} helperText="Use at least 8 characters." onChange={(e) => { setPassword(e.target.value); setPasswordError(''); }}/>
        <Button size="medium" type="primary" state="enabled" label="Sign Up" htmlType="submit" loading={loading}/>
      </Form>
      <Line label="or"/>
      <Button size="medium" type="secondary" state="enabled" label="Continue with Google" decoIcon={<BrandIcon name="google"/>}/>
    </Center>);
}
