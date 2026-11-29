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
const canChange = true;

const providerOptions = [
  { value: 'anthropic', label: 'Anthropic', secondLabel: 'Claude Sonnet, Opus and Haiku' },
  { value: 'openai', label: 'OpenAI', secondLabel: 'GPT-4o and GPT-4.1' },
  { value: 'google', label: 'Google Gemini', secondLabel: 'Gemini Pro and Flash' },
];

// Each choice needs a line that says what it does, so this is a RadioGroup and not a SegmentedControl.
const routingOptions = [
  { value: 'auto', label: 'Auto', secondLabel: 'The best model for each request. The default.' },
  { value: 'cost', label: 'Lower cost', secondLabel: 'Use cheaper models when they can do the job.' },
  { value: 'quality', label: 'Higher quality', secondLabel: 'Use the most capable model for every request.' },
];

const maxInstructions = 1000;
const failedMessage = 'Could not save. Try again.';

export default function AgentSettingsForm() {
  const [provider, setProvider] = useState('anthropic');
  const [providerError, setProviderError] = useState('');
  const [savingProvider, setSavingProvider] = useState(false);

  const [routing, setRouting] = useState('auto');
  const [routingError, setRoutingError] = useState('');
  const [savingRouting, setSavingRouting] = useState(false);

  const [savedInstructions, setSavedInstructions] = useState('Answer in short sentences. Link the task when you mention one.');
  const [instructions, setInstructions] = useState('Answer in short sentences. Link the task when you mention one.');
  const [instructionsError, setInstructionsError] = useState('');
  const [savingInstructions, setSavingInstructions] = useState(false);
  const [instructionsSaved, setInstructionsSaved] = useState(false);

  const [savedBudget, setSavedBudget] = useState('200');
  const [budget, setBudget] = useState('200');
  const [budgetError, setBudgetError] = useState('');
  const [savingBudget, setSavingBudget] = useState(false);
  const [budgetSaved, setBudgetSaved] = useState(false);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // One 'Saved' timer per group, cleared before a new one starts, so an old one cannot end a new 'Saved' early.
  const instructionsSavedTimer = useRef<ReturnType<typeof setTimeout>>();
  const budgetSavedTimer = useRef<ReturnType<typeof setTimeout>>();

  // Stops every request and every 'Saved' if the example goes away before they end.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    clearTimeout(instructionsSavedTimer.current);
    clearTimeout(budgetSavedTimer.current);
  }, []);

  // Stands in for the request to the server.
  function later(callback: () => void, ms: number) {
    timers.current.push(setTimeout(callback, ms));
  }

  // A choice stands alone, so it saves as soon as it is made. Nothing shows when it works.
  // While the request runs the group is disabled. When it fails, the old choice comes back and a line says why.
  function handleProvider(next: string) {
    if (savingProvider || next === provider) return;
    const before = provider;
    setProviderError('');
    setProvider(next);
    setSavingProvider(true);
    later(() => {
      setSavingProvider(false);
      // Stands in for a connection that is down: Google Gemini never saves.
      if (next === 'google') {
        setProvider(before);
        setProviderError(failedMessage);
      }
    }, 900);
  }

  function handleRouting(next: string) {
    if (savingRouting || next === routing) return;
    setRoutingError('');
    setRouting(next);
    setSavingRouting(true);
    later(() => setSavingRouting(false), 900);
  }

  // Instructions are a group with one Save Button: 'Saved' shows for 2 seconds, and the Button is disabled while nothing changed.
  function handleSaveInstructions() {
    if (savingInstructions) return;
    if (instructions.length > maxInstructions) {
      setInstructionsError(`Use up to ${maxInstructions.toLocaleString('en-US')} characters.`);
      return;
    }
    setInstructionsError('');
    setSavingInstructions(true);
    later(() => {
      setSavedInstructions(instructions);
      setSavingInstructions(false);
      setInstructionsSaved(true);
      clearTimeout(instructionsSavedTimer.current);
      instructionsSavedTimer.current = setTimeout(() => setInstructionsSaved(false), 2000);
    }, 1200);
  }

  function handleSaveBudget() {
    if (savingBudget) return;
    if (!/^\d+$/.test(budget.trim())) {
      setBudgetError('Enter a whole number of dollars, like 200.');
      return;
    }
    setBudgetError('');
    setSavingBudget(true);
    later(() => {
      setSavedBudget(budget.trim());
      setBudget(budget.trim());
      setSavingBudget(false);
      setBudgetSaved(true);
      clearTimeout(budgetSavedTimer.current);
      budgetSavedTimer.current = setTimeout(() => setBudgetSaved(false), 2000);
    }, 1200);
  }

  const instructionsChanged = instructions !== savedInstructions;
  const budgetChanged = budget.trim() !== savedBudget;

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Agent</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">How the Acme agent works for everyone in this workspace.</Paragraph>
          {!canChange && <Paragraph tone="secondary" size="body2" measure="none">Only admins can change this.</Paragraph>}
        </Stack>

        {/* Both choices save as soon as they change, so this section has no Save Button. */}
        <SettingsSection title="Model" description="Each choice saves as soon as you make it.">
          <FormField id="agent-settings-provider" label="AI provider" error={providerError}>
            {(f) => (
              <RadioGroup
                id={f.id}
                aria-describedby={f['aria-describedby']}
                aria-label="AI provider"
                variant="card"
                options={providerOptions}
                selectedValue={provider}
                disabled={!canChange || savingProvider}
                onChange={handleProvider}
              />
            )}
          </FormField>
          <FormField id="agent-settings-routing" label="Routing" help="How the agent picks a model for each request." error={routingError}>
            {(f) => (
              <RadioGroup
                id={f.id}
                aria-describedby={f['aria-describedby']}
                aria-label="Routing"
                options={routingOptions}
                selectedValue={routing}
                disabled={!canChange || savingRouting}
                onChange={handleRouting}
              />
            )}
          </FormField>
        </SettingsSection>

        <SettingsSection title="Instructions" description="What the agent should know about how your team works.">
          <Form aria-label="Instructions" gap="medium" onSubmit={handleSaveInstructions}>
            <FormField id="agent-settings-instructions" label="Instructions" help={`Up to ${maxInstructions.toLocaleString('en-US')} characters. Every conversation uses them.`} error={instructionsError}>
              {(f) => (
                <Textarea
                  id={f.id}
                  aria-describedby={f['aria-describedby']}
                  aria-invalid={f['aria-invalid']}
                  value={instructions}
                  disabled={!canChange || savingInstructions}
                  onChange={(e) => { setInstructions(e.target.value); setInstructionsError(''); setInstructionsSaved(false); }}
                />
              )}
            </FormField>
            {canChange && (
              <Cluster>
                <Button size="medium" type="primary" state={instructionsChanged || savingInstructions ? 'enabled' : 'disabled'} label={instructionsSaved ? 'Saved' : 'Save'} aria-label={`${instructionsSaved ? 'Saved' : 'Save'} instructions`} htmlType="submit" loading={savingInstructions} />
              </Cluster>
            )}
          </Form>
        </SettingsSection>

        <SettingsSection title="Budget" description="This month the agent has used $84.">
          <Form aria-label="Budget" gap="medium" onSubmit={handleSaveBudget}>
            <FormField id="agent-settings-budget" label="Monthly cap in US dollars" help="The agent stops when this month's use reaches the cap, and starts again next month." error={budgetError}>
              {(f) => (
                <TextField
                  id={f.id}
                  type="number"
                  aria-describedby={f['aria-describedby']}
                  aria-invalid={f['aria-invalid']}
                  value={budget}
                  disabled={!canChange || savingBudget}
                  autoComplete="off"
                  onChange={(e) => { setBudget(e.target.value); setBudgetError(''); setBudgetSaved(false); }}
                />
              )}
            </FormField>
            {canChange && (
              <Cluster>
                <Button size="medium" type="primary" state={budgetChanged || savingBudget ? 'enabled' : 'disabled'} label={budgetSaved ? 'Saved' : 'Save'} aria-label={`${budgetSaved ? 'Saved' : 'Save'} budget`} htmlType="submit" loading={savingBudget} />
              </Cluster>
            )}
          </Form>
        </SettingsSection>
      </Stack>
    </Center>
  );
}
