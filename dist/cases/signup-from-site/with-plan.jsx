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
var productMark = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='10' fill='%232f6b4f'/%3E%3Cpath d='M20 9 31 31h-6l-5-11-5 11H9z' fill='%23fff'/%3E%3C/svg%3E";
// A real app passes the router from its framework, such as Next's useRouter().
var router = { push: function (url) { return console.info("Go to ".concat(url)); } };
// The paid plans, with the names and prices of the case 'Plan picker'. A real app reads them from the same place.
// Free needs no line: it is what the plain sign-up gives.
var paidPlans = {
    pro: { name: 'Pro', price: 8 },
    business: { name: 'Business', price: 16 },
};
var trialDays = 14;
// A small check: some text, an @, then some text.
function looksLikeEmail(value) {
    return /^[^@\s]+@[^@\s]+$/.test(value);
}
// `plan` is read from the address, such as '/sign-up?plan=pro'. A plan the app does not know shows the plain sign-up.
// `failOnce` is for tests only: the first request fails, so the plan can be seen to stay.
export default function SignupFromSiteWithPlan(_a) {
    var _b = _a === void 0 ? {} : _a, _c = _b.plan, plan = _c === void 0 ? 'pro' : _c, _d = _b.failOnce, failOnce = _d === void 0 ? false : _d;
    var picked = Object.prototype.hasOwnProperty.call(paidPlans, plan) ? paidPlans[plan] : undefined;
    var _e = useState('Dana Lee'), name = _e[0], setName = _e[1];
    var _f = useState('dana@acme.example'), email = _f[0], setEmail = _f[1];
    var _g = useState(''), password = _g[0], setPassword = _g[1];
    var _h = useState(''), error = _h[0], setError = _h[1];
    var _j = useState(''), nameError = _j[0], setNameError = _j[1];
    var _k = useState(''), emailError = _k[0], setEmailError = _k[1];
    var _l = useState(''), passwordError = _l[0], setPasswordError = _l[1];
    var _m = useState(false), loading = _m[0], setLoading = _m[1];
    // The address the link went to. Set once the account request ends, which shows the check-your-email view.
    var _o = useState(''), sentTo = _o[0], setSentTo = _o[1];
    var _p = useState(false), resending = _p[0], setResending = _p[1];
    var _q = useState(false), resent = _q[0], setResent = _q[1];
    var timer = useRef();
    var failNext = useRef(failOnce);
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    // 'Sent' shows for 2 seconds, then the Button reads 'Send Again'.
    useEffect(function () {
        if (!resent)
            return;
        var timer = setTimeout(function () { return setResent(false); }, 2000);
        return function () { return clearTimeout(timer); };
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
        var address = email.trim();
        // Stands in for the request to the server. It sends the plan with the account, so the app starts the trial on it.
        timer.current = setTimeout(function () {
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
        timer.current = setTimeout(function () {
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
          {picked && <Paragraph tone="secondary" measure="none">{"Your plan is ".concat(picked.name, ". The ").concat(trialDays, "-day trial starts when you open the link.")}</Paragraph>}
        </Stack>
        <Stack gap="large">
          <Button size="medium" type="secondary" state="enabled" label={resent ? 'Sent' : 'Send Again'} loading={resending} onClickButton={handleSendAgain}/>
          <Button size="medium" type="textOnly" state="enabled" label="Back to Login" onClickButton={function () { return router.push('/login'); }}/>
        </Stack>
      </Center>);
    }
    return (<Center fill>
      <Image src={productMark} alt="Acme" width={40} height={40}/>
      <TabsContainer fill>
        {/* Log In keeps the plan too, for a visitor who already has an account. */}
        <Tab label="Log In" isSelected={false} href={picked ? "/login?plan=".concat(plan) : '/login'} router={router} onClickTab={function () { }}/>
        <Tab label="Sign Up" isSelected onClickTab={function () { }}/>
      </TabsContainer>
      {picked && (
        // No card here: the person pays after the trial, once the account exists.
        <Stack gap="small">
          <Alert type="info" variant="inline" message={"You picked ".concat(picked.name, ", ").concat(formatMoney(picked.price), " per member per month. You pay after a ").concat(trialDays, "-day trial.")} autoDismiss={false}/>
          <Link href="/#pricing" size="body2">Change Plan</Link>
        </Stack>)}
      <Form aria-label="Sign up" onSubmit={handleSubmit}>
        {error && <Alert type="error" variant="inline" message={error} showCloseButton onClose={function () { return setError(''); }}/>}
        <TextField id="signup-from-site-name" label="Name" autoComplete="name" value={name} disabled={loading} error={Boolean(nameError)} errorText={nameError} onChange={function (e) { setName(e.target.value); setNameError(''); }}/>
        <TextField id="signup-from-site-email" label="Email" type="email" autoComplete="username" value={email} disabled={loading} error={Boolean(emailError)} errorText={emailError} onChange={function (e) { setEmail(e.target.value); setEmailError(''); }}/>
        <TextField id="signup-from-site-password" label="Password" type="password" autoComplete="new-password" value={password} disabled={loading} error={Boolean(passwordError)} errorText={passwordError} helperText="Use at least 8 characters." onChange={function (e) { setPassword(e.target.value); setPasswordError(''); }}/>
        <Button size="medium" type="primary" state="enabled" label="Sign Up" htmlType="submit" loading={loading}/>
      </Form>
      <Line label="or"/>
      <Button size="medium" type="secondary" state="enabled" label="Continue with Google" decoIcon={<BrandIcon name="google"/>}/>
    </Center>);
}
