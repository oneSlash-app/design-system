'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Form from '../../components/form';
import DateField from '../../components/dateField';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';

// "Today" in this example. A real app passes its own today as `max`, as 'YYYY-MM-DD'.
const today = '2026-11-16';

export default function DateFieldTyped() {
  // The day as 'YYYY-MM-DD'
  const [saved, setSaved] = useState('1990-04-12');
  const [birth, setBirth] = useState('1990-04-12');
  // The field's own message for a date typed wrong or after today. While it is set, nothing is saved.
  const [birthError, setBirthError] = useState<string | null>(null);
  // The form's message for an empty field
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const savedTimer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request and the 'Saved' if the example goes away before they end.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    clearTimeout(savedTimer.current);
  }, []);

  function handleSave() {
    if (saving || birthError) return;
    if (!birth) {
      setError('Enter your date of birth as MM/DD/YYYY.');
      return;
    }
    setError('');
    setSaving(true);
    // Stands in for the request to the server.
    timers.current.push(setTimeout(() => {
      setSaving(false);
      setSaved(birth);
      setJustSaved(true);
      clearTimeout(savedTimer.current);
      savedTimer.current = setTimeout(() => setJustSaved(false), 2000);
    }, 1200));
  }

  const changed = birth !== saved;

  return (
    <Center width="form">
      <Stack gap="large">
        <Heading level={1} size="h5">Personal details</Heading>
        <Form aria-label="Personal details" gap="large" onSubmit={handleSave}>
          {/* Typed only: a date of birth is years away, where paging a calendar would take too long */}
          <DateField
            id="date-field-birth"
            label="Date of birth"
            value={birth}
            onChange={(day, detail) => { setBirth(day); setBirthError(detail.error); setJustSaved(false); setError(''); }}
            max={today}
            required
            calendar={false}
            disabled={saving}
            errorText={error || undefined}
          />
          <Cluster>
            <Button size="medium" type="primary" state={changed || saving ? 'enabled' : 'disabled'} label={justSaved ? 'Saved' : 'Save'} htmlType="submit" loading={saving} />
          </Cluster>
        </Form>
      </Stack>
    </Center>
  );
}
