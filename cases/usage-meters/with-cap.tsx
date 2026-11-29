'use client';
import { useEffect, useRef, useState } from 'react';
import Alert from '../../components/alert';
import Paragraph from '../../components/paragraph';
import Progress from '../../components/progress';
import Button from '../../components/button';
import Form from '../../components/form';
import FormField from '../../components/formField';
import TextField from '../../components/textField';
import SettingsSection from '../../components/settingsSection';
import { formatMoney } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app reads these from the server. Extra AI agent responses cost $0.05 each, and $18.40 is spent so far.
const spent = 18.4;

// A real app reads this from the person's role. Only an admin sets the cap.
const canChangeCap = true;

export default function UsageMetersWithCap() {
  const [cap, setCap] = useState<number | null>(20);
  const [draft, setDraft] = useState('20');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  // Cleared before a new 'Saved' starts, so an old timer cannot end it early.
  const savedTimer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request and the 'Saved' if the example goes away before they end.
  useEffect(() => () => {
    clearTimeout(timer.current);
    clearTimeout(savedTimer.current);
  }, []);

  const next = draft.trim() === '' ? null : Number(draft);
  const changed = next !== cap;

  // The cap is one field with one Save Button. Empty means no cap.
  function handleSave() {
    if (saving || !changed) return;
    if (next !== null && !(Number.isInteger(next) && next >= 1 && next <= 10000)) {
      setError(`Enter a whole amount from ${formatMoney(1)} to ${formatMoney(10000)}, or leave it empty for no cap.`);
      return;
    }
    setError('');
    setSaving(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setCap(next);
      setSaving(false);
      setSaved(true);
      clearTimeout(savedTimer.current);
      savedTimer.current = setTimeout(() => setSaved(false), 2000);
    }, 1200);
  }

  const reached = cap !== null && spent >= cap;

  return (
    <Center width="page">
      <SettingsSection title="Usage" description={`This month, on the Pro plan. Extra AI agent responses cost ${formatMoney(0.05)} each.`}>
        <Stack gap="large">
          <Stack gap="small">
            {/* A cap is a limit: the bar warns near it and says 'Limit reached' at it. With no cap there is no bar. */}
            <Progress
              label="Spend this month"
              value={spent}
              max={cap}
              valueText={cap === null ? `${formatMoney(spent)} so far, no cap` : `${formatMoney(spent)} of ${formatMoney(cap)}`}
            />
            <Paragraph tone="secondary" size="body2" measure="none">Resets on Dec 1.</Paragraph>
            {reached && <Alert type="warning" variant="inline" autoDismiss={false} message="AI agent responses are paused. Raise the cap, or they start again on Dec 1." />}
          </Stack>
          {canChangeCap ? (
            <Form aria-label="Monthly spend cap" gap="medium" onSubmit={handleSave}>
              <FormField id="usage-meters-cap" label="Monthly spend cap (USD)" help="AI agent responses pause when the cap is reached. Leave it empty for no cap." error={error}>
                {(f) => (
                  <TextField
                    id={f.id}
                    aria-describedby={f['aria-describedby']}
                    aria-invalid={f['aria-invalid']}
                    type="number"
                    value={draft}
                    disabled={saving}
                    onChange={(e) => { setDraft(e.target.value); setError(''); setSaved(false); }}
                  />
                )}
              </FormField>
              <Cluster>
                <Button size="medium" type="primary" state={changed || saving ? 'enabled' : 'disabled'} label={saved ? 'Saved' : 'Save'} htmlType="submit" loading={saving} />
              </Cluster>
            </Form>
          ) : (
            <Paragraph tone="secondary" size="body2" measure="none">{`The monthly spend cap is ${cap === null ? 'not set' : formatMoney(cap)}. Only admins can change it.`}</Paragraph>
          )}
        </Stack>
      </SettingsSection>
    </Center>
  );
}
