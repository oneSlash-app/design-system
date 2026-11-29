'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Form from '../../components/form';
import FormField from '../../components/formField';
import RadioGroup from '../../components/radioGroup';
import Textarea from '../../components/textarea';
import TextField from '../../components/textField';
import Button from '../../components/button';
import SettingsSection from '../../components/settingsSection';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the person's role. Only an admin can change the agent.
var canChange = true;
var providerOptions = [
    { value: 'anthropic', label: 'Anthropic', secondLabel: 'Claude Sonnet, Opus and Haiku' },
    { value: 'openai', label: 'OpenAI', secondLabel: 'GPT-4o and GPT-4.1' },
    { value: 'google', label: 'Google Gemini', secondLabel: 'Gemini Pro and Flash' },
];
// Each choice needs a line that says what it does, so this is a RadioGroup and not a SegmentedControl.
var routingOptions = [
    { value: 'auto', label: 'Auto', secondLabel: 'The best model for each request. The default.' },
    { value: 'cost', label: 'Lower cost', secondLabel: 'Use cheaper models when they can do the job.' },
    { value: 'quality', label: 'Higher quality', secondLabel: 'Use the most capable model for every request.' },
];
var maxInstructions = 1000;
var failedMessage = 'Could not save. Try again.';
export default function AgentSettingsForm() {
    var _a = useState('anthropic'), provider = _a[0], setProvider = _a[1];
    var _b = useState(''), providerError = _b[0], setProviderError = _b[1];
    var _c = useState(false), savingProvider = _c[0], setSavingProvider = _c[1];
    var _d = useState('auto'), routing = _d[0], setRouting = _d[1];
    var _e = useState(''), routingError = _e[0], setRoutingError = _e[1];
    var _f = useState(false), savingRouting = _f[0], setSavingRouting = _f[1];
    var _g = useState('Answer in short sentences. Link the task when you mention one.'), savedInstructions = _g[0], setSavedInstructions = _g[1];
    var _h = useState('Answer in short sentences. Link the task when you mention one.'), instructions = _h[0], setInstructions = _h[1];
    var _j = useState(''), instructionsError = _j[0], setInstructionsError = _j[1];
    var _k = useState(false), savingInstructions = _k[0], setSavingInstructions = _k[1];
    var _l = useState(false), instructionsSaved = _l[0], setInstructionsSaved = _l[1];
    var _m = useState('200'), savedBudget = _m[0], setSavedBudget = _m[1];
    var _o = useState('200'), budget = _o[0], setBudget = _o[1];
    var _p = useState(''), budgetError = _p[0], setBudgetError = _p[1];
    var _q = useState(false), savingBudget = _q[0], setSavingBudget = _q[1];
    var _r = useState(false), budgetSaved = _r[0], setBudgetSaved = _r[1];
    var timers = useRef([]);
    // One 'Saved' timer per group, cleared before a new one starts, so an old one cannot end a new 'Saved' early.
    var instructionsSavedTimer = useRef();
    var budgetSavedTimer = useRef();
    // Stops every request and every 'Saved' if the example goes away before they end.
    useEffect(function () { return function () {
        timers.current.forEach(clearTimeout);
        clearTimeout(instructionsSavedTimer.current);
        clearTimeout(budgetSavedTimer.current);
    }; }, []);
    // Stands in for the request to the server.
    function later(callback, ms) {
        timers.current.push(setTimeout(callback, ms));
    }
    // A choice stands alone, so it saves as soon as it is made. Nothing shows when it works.
    // While the request runs the group is disabled. When it fails, the old choice comes back and a line says why.
    function handleProvider(next) {
        if (savingProvider || next === provider)
            return;
        var before = provider;
        setProviderError('');
        setProvider(next);
        setSavingProvider(true);
        later(function () {
            setSavingProvider(false);
            // Stands in for a connection that is down: Google Gemini never saves.
            if (next === 'google') {
                setProvider(before);
                setProviderError(failedMessage);
            }
        }, 900);
    }
    function handleRouting(next) {
        if (savingRouting || next === routing)
            return;
        setRoutingError('');
        setRouting(next);
        setSavingRouting(true);
        later(function () { return setSavingRouting(false); }, 900);
    }
    // Instructions are a group with one Save Button: 'Saved' shows for 2 seconds, and the Button is disabled while nothing changed.
    function handleSaveInstructions() {
        if (savingInstructions)
            return;
        if (instructions.length > maxInstructions) {
            setInstructionsError("Use up to ".concat(maxInstructions.toLocaleString('en-US'), " characters."));
            return;
        }
        setInstructionsError('');
        setSavingInstructions(true);
        later(function () {
            setSavedInstructions(instructions);
            setSavingInstructions(false);
            setInstructionsSaved(true);
            clearTimeout(instructionsSavedTimer.current);
            instructionsSavedTimer.current = setTimeout(function () { return setInstructionsSaved(false); }, 2000);
        }, 1200);
    }
    function handleSaveBudget() {
        if (savingBudget)
            return;
        if (!/^\d+$/.test(budget.trim())) {
            setBudgetError('Enter a whole number of dollars, like 200.');
            return;
        }
        setBudgetError('');
        setSavingBudget(true);
        later(function () {
            setSavedBudget(budget.trim());
            setBudget(budget.trim());
            setSavingBudget(false);
            setBudgetSaved(true);
            clearTimeout(budgetSavedTimer.current);
            budgetSavedTimer.current = setTimeout(function () { return setBudgetSaved(false); }, 2000);
        }, 1200);
    }
    var instructionsChanged = instructions !== savedInstructions;
    var budgetChanged = budget.trim() !== savedBudget;
    return (<Center width="page">
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Agent</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">How the Acme agent works for everyone in this workspace.</Paragraph>
          {!canChange && <Paragraph tone="secondary" size="body2" measure="none">Only admins can change this.</Paragraph>}
        </Stack>

        {/* Both choices save as soon as they change, so this section has no Save Button. */}
        <SettingsSection title="Model" description="Each choice saves as soon as you make it.">
          <FormField id="agent-settings-provider" label="AI provider" error={providerError}>
            {function (f) { return (<RadioGroup id={f.id} aria-describedby={f['aria-describedby']} aria-label="AI provider" variant="card" options={providerOptions} selectedValue={provider} disabled={!canChange || savingProvider} onChange={handleProvider}/>); }}
          </FormField>
          <FormField id="agent-settings-routing" label="Routing" help="How the agent picks a model for each request." error={routingError}>
            {function (f) { return (<RadioGroup id={f.id} aria-describedby={f['aria-describedby']} aria-label="Routing" options={routingOptions} selectedValue={routing} disabled={!canChange || savingRouting} onChange={handleRouting}/>); }}
          </FormField>
        </SettingsSection>

        <SettingsSection title="Instructions" description="What the agent should know about how your team works.">
          <Form aria-label="Instructions" gap="medium" onSubmit={handleSaveInstructions}>
            <FormField id="agent-settings-instructions" label="Instructions" help={"Up to ".concat(maxInstructions.toLocaleString('en-US'), " characters. Every conversation uses them.")} error={instructionsError}>
              {function (f) { return (<Textarea id={f.id} aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} value={instructions} disabled={!canChange || savingInstructions} onChange={function (e) { setInstructions(e.target.value); setInstructionsError(''); setInstructionsSaved(false); }}/>); }}
            </FormField>
            {canChange && (<Cluster>
                <Button size="medium" type="primary" state={instructionsChanged || savingInstructions ? 'enabled' : 'disabled'} label={instructionsSaved ? 'Saved' : 'Save'} aria-label={"".concat(instructionsSaved ? 'Saved' : 'Save', " instructions")} htmlType="submit" loading={savingInstructions}/>
              </Cluster>)}
          </Form>
        </SettingsSection>

        <SettingsSection title="Budget" description="This month the agent has used $84.">
          <Form aria-label="Budget" gap="medium" onSubmit={handleSaveBudget}>
            <FormField id="agent-settings-budget" label="Monthly cap in US dollars" help="The agent stops when this month's use reaches the cap, and starts again next month." error={budgetError}>
              {function (f) { return (<TextField id={f.id} type="number" aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} value={budget} disabled={!canChange || savingBudget} autoComplete="off" onChange={function (e) { setBudget(e.target.value); setBudgetError(''); setBudgetSaved(false); }}/>); }}
            </FormField>
            {canChange && (<Cluster>
                <Button size="medium" type="primary" state={budgetChanged || savingBudget ? 'enabled' : 'disabled'} label={budgetSaved ? 'Saved' : 'Save'} aria-label={"".concat(budgetSaved ? 'Saved' : 'Save', " budget")} htmlType="submit" loading={savingBudget}/>
              </Cluster>)}
          </Form>
        </SettingsSection>
      </Stack>
    </Center>);
}
