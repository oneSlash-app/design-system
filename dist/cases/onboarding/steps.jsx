'use client';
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
import Form from '../../components/form';
import TextField from '../../components/textField';
import Alert from '../../components/alert';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';
var titles = ['Name your workspace', 'Invite your team', 'You are set'];
// A small check: some text, an @, then some text.
function looksLikeEmail(value) {
    return /^[^@\s]+@[^@\s]+$/.test(value);
}
function addresses(text) {
    return text.split(',').map(function (a) { return a.trim(); }).filter(Boolean);
}
// `failOn` makes the workspace request fail once, so a test can see the error. A real app leaves it out.
// A real app saves each step on Continue. A person who leaves comes back to the first step not done,
// with what they entered, and the steps before it show what was saved.
export default function OnboardingSteps(_a) {
    var _b = _a === void 0 ? {} : _a, failOn = _b.failOn;
    var _c = useState(0), step = _c[0], setStep = _c[1];
    // What the person typed stays in state, so Back shows it again.
    var _d = useState(''), name = _d[0], setName = _d[1];
    var _e = useState(''), emails = _e[0], setEmails = _e[1];
    var _f = useState(''), nameError = _f[0], setNameError = _f[1];
    var _g = useState(''), emailError = _g[0], setEmailError = _g[1];
    var _h = useState(''), error = _h[0], setError = _h[1];
    var _j = useState(false), loading = _j[0], setLoading = _j[1];
    // What was saved: the workspace's name once it exists, and the addresses already invited.
    // Back and Continue again never make the workspace twice or send an invite twice.
    var _k = useState(null), created = _k[0], setCreated = _k[1];
    var _l = useState([]), sent = _l[0], setSent = _l[1];
    var heading = useRef(null);
    var failed = useRef(false);
    var timer = useRef();
    // Set on a step change; run after the next render, once the new heading is on screen.
    var focusNext = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // Each step change moves focus to the step's heading, so a screen reader reads where the person is.
    // The first step keeps focus where the page put it.
    function go(next) {
        setError('');
        setNameError('');
        setEmailError('');
        setStep(next);
        focusNext.current = function () { var _a; return (_a = heading.current) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); };
    }
    function back() {
        if (loading)
            return;
        go(step - 1);
    }
    function createWorkspace() {
        if (loading)
            return;
        setError('');
        setNameError('');
        var wanted = name.trim();
        if (!wanted) {
            setNameError('Enter a name for your workspace.');
            return;
        }
        // Already saved with this name: go on with no request.
        if (wanted === created) {
            go(1);
            return;
        }
        setLoading(true);
        // Stands in for the request to the server: it creates the workspace, or renames it when it exists.
        // The step and its Buttons stay while it runs.
        timer.current = setTimeout(function () {
            setLoading(false);
            if (failOn === 'workspace' && !failed.current) {
                failed.current = true;
                setError(created === null ? 'The workspace was not created. Try again.' : 'The workspace was not renamed. Try again.');
                return;
            }
            setCreated(wanted);
            go(1);
        }, 1200);
    }
    function sendInvites() {
        if (loading)
            return;
        setError('');
        setEmailError('');
        var list = addresses(emails);
        if (list.length === 0 && sent.length === 0) {
            setEmailError('Enter an email address, or choose Skip for Now.');
            return;
        }
        var wrong = list.find(function (a) { return !looksLikeEmail(a); });
        if (wrong) {
            setEmailError("Check ".concat(wrong, ". Enter an address like name@example.com."));
            return;
        }
        // Only addresses not yet invited are sent. With none, the step goes on at once.
        var fresh = list.filter(function (a) { return !sent.includes(a); });
        if (fresh.length === 0) {
            go(2);
            return;
        }
        setLoading(true);
        // Stands in for the request to the server. A failed request shows an inline error Alert, as on the first step.
        timer.current = setTimeout(function () {
            setLoading(false);
            setSent(function (s) { return __spreadArray(__spreadArray([], s, true), fresh, true); });
            go(2);
        }, 1200);
    }
    // Skip sends nothing and goes on at once. Invites already sent stay sent.
    function skip() {
        if (loading)
            return;
        go(2);
    }
    var workspace = created !== null && created !== void 0 ? created : name.trim();
    return (<Center width="form">
      <Stack gap="small">
        {/* The count of steps is said up front, in words. */}
        <Paragraph size="body2" tone="secondary" measure="none">{"Step ".concat(step + 1, " of ").concat(titles.length)}</Paragraph>
        <Heading ref={heading} tabIndex={-1} level={1} size="h5">{titles[step]}</Heading>
      </Stack>

      {step === 0 && (<Form aria-label={titles[0]} onSubmit={createWorkspace}>
          {/* A failed request keeps the step and what was typed, and says so above the fields and the Buttons. */}
          {error && <Alert type="error" variant="inline" message={error} showCloseButton onClose={function () { return setError(''); }}/>}
          <TextField id="onboarding-steps-workspace" label="Workspace name" value={name} disabled={loading} error={Boolean(nameError)} errorText={nameError} helperText="Your team works here. You can change the name later." onChange={function (e) { setName(e.target.value); setNameError(''); }}/>
          <Cluster gap="small">
            <Button size="medium" type="primary" state="enabled" label="Continue" htmlType="submit" loading={loading}/>
          </Cluster>
        </Form>)}

      {step === 1 && (<Form aria-label={titles[1]} onSubmit={sendInvites}>
          {error && <Alert type="error" variant="inline" message={error} showCloseButton onClose={function () { return setError(''); }}/>}
          <Paragraph measure="none">{"Invite the people you work with to ".concat(workspace, ". You can skip this and invite them later.")}</Paragraph>
          <TextField id="onboarding-steps-emails" label="Email addresses" type="email" value={emails} disabled={loading} error={Boolean(emailError)} errorText={emailError} helperText="Separate addresses with commas." onChange={function (e) { setEmails(e.target.value); setEmailError(''); }}/>
          <Cluster gap="small" justify="between">
            <Button size="medium" type="tertiary" state="enabled" label="Back" decoIcon="ChevronLeft" onClickButton={back}/>
            <Cluster gap="small">
              <Button size="medium" type="tertiary" state="enabled" label="Skip for Now" onClickButton={skip}/>
              <Button size="medium" type="primary" state="enabled" label="Continue" htmlType="submit" loading={loading}/>
            </Cluster>
          </Cluster>
        </Form>)}

      {step === 2 && (<Stack gap="large">
          <Paragraph measure="none">
            {sent.length === 0
                ? "".concat(workspace, " is ready. No invites were sent. You can invite your team later in Settings, under Members.")
                : "".concat(workspace, " is ready. Invites went to ").concat(sent.length, " ").concat(sent.length === 1 ? 'person' : 'people', ".")}
          </Paragraph>
          <Cluster gap="small" justify="between">
            <Button size="medium" type="tertiary" state="enabled" label="Back" decoIcon="ChevronLeft" onClickButton={back}/>
            {/* A real app goes to the new workspace. */}
            <Button size="medium" type="primary" state="enabled" label="Go to Workspace" href="/workspace"/>
          </Cluster>
        </Stack>)}
    </Center>);
}
