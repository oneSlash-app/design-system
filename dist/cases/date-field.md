# Date field

A person gives one day, such as when a token expires or their date of birth.

For: an app

## Do

- Use `DateField`. The person types the date as MM/DD/YYYY, such as '11/16/2026', or picks it from the calendar.
- Store the value as an ISO day, such as '2026-11-16'. Write it in text as 'Nov 16, 2026'.
- Pass `min` or `max` as an ISO day when only some days can be chosen. Days outside them cannot be picked in the calendar.
- Let the field say why a date cannot be used: 'Choose Nov 16, 2026 or later.' for a day before `min`, and 'Choose Dec 31, 2026 or earlier.' for a day after `max`.
- Let the field say how to fix a date that is not real, such as '02/30/2026': 'Enter a real date as MM/DD/YYYY.' A two-digit year says 'Enter the year in four digits, like 2026.'
- Name the format in the helper text, and say what an empty field means: 'MM/DD/YYYY, or empty for no end date.'
- Pass `calendar={false}` for a date years away, such as a date of birth. Paging a calendar back 30 years takes too long.
- Read the second argument of `onChange`: `''` with `error: null` is an empty field, and `''` with an error is a date typed wrong. Do not submit while `error` is set. The field already shows why under itself.
- Treat an empty optional date as no date, such as no end date for a token.
- Show a problem from the form, such as a required date left empty, through `errorText`, as the rule 'A form error shows next to the problem' says: 'Enter your date of birth as MM/DD/YYYY.'
- Save a date in a group of fields with one Save Button, as the rule 'A setting saves in place, or with one Save Button' says.
- Put an expiry date in the create Modal of the case 'API keys', under 'Name'. The example shows the fields on a page to keep it short.

## Don't

- Do not ask for a date in three `Select`s for the month, the day and the year.
- Do not make the calendar the only way in. A person who knows the date types it.
- Do not use the browser's own date input. It looks different in each browser and cannot follow the theme.
- Do not show the stored ISO day to the person. Show '11/16/2026' in the field and 'Nov 16, 2026' in text.
- Do not build a date range from two `DateField`s in a filter. Use the presets of the case 'Filter menu'.

## Option: Typed or picked from a calendar

Use when: The date is near today and the person picks it, such as when a token expires.

Uses: `Button`, `Center`, `Cluster`, `CopyField`, `DateField`, `Form`, `FormField`, `Heading`, `Paragraph`, `Stack`, `TextField`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Form from 'oneslash-design-system/components/form';
import FormField from 'oneslash-design-system/components/formField';
import TextField from 'oneslash-design-system/components/textField';
import DateField from 'oneslash-design-system/components/dateField';
import CopyField from 'oneslash-design-system/components/copyField';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// In an app, these fields sit in the 'Create Key' Modal of the case 'API keys'.
// "Today" in this example. A real app passes its own today as `min`, as 'YYYY-MM-DD'.
const today = '2026-11-16';
// The token the server made. A real app gets it once, in the reply to the create request.
const madeToken = 'acme_tok_9Rk2vQ7mXa4LwT8cZp1Hd6Ns';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// '2026-12-16' as 'Dec 16, 2026', for the line under the new token
function formatDay(day: string) {
  const [year, month, date] = day.split('-').map(Number);
  return `${months[month - 1]} ${date}, ${year}`;
}

export default function DateFieldCalendar() {
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  // The day as 'YYYY-MM-DD', or '' for no end date
  const [expires, setExpires] = useState('');
  // The field's own message for a date typed wrong. While it is set, the token is not created.
  const [expiresError, setExpiresError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [made, setMade] = useState<{ name: string; expires: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  function handleCreate() {
    if (creating) return;
    setNameError(name.trim() ? '' : 'Enter a name for the token.');
    // A date typed wrong shows its message under the field. An empty date means no end date.
    if (!name.trim() || expiresError) return;
    setCreating(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setCreating(false);
      setMade({ name: name.trim(), expires });
    }, 1200);
  }

  function handleDone() {
    setMade(null);
    setName('');
    setExpires('');
    setExpiresError(null);
  }

  return (
    <Center width="form">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">New access token</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">A token lets a script use Acme as you until the day it expires.</Paragraph>
        </Stack>
        {made ? (
          <Stack gap="large">
            <CopyField id="date-field-token" label={made.name} value={madeToken} mono reveal="once" />
            <Paragraph size="body2" measure="none">{made.expires ? `Expires ${formatDay(made.expires)}.` : 'Never expires.'}</Paragraph>
            <Cluster>
              <Button size="medium" type="primary" state="enabled" label="Done" onClickButton={handleDone} />
            </Cluster>
          </Stack>
        ) : (
          <Form aria-label="New access token" gap="large" onSubmit={handleCreate}>
            <FormField id="date-field-name" label="Name" help="Say what will use it, such as Deploy script." error={nameError}>
              {(f) => (
                <TextField
                  id={f.id}
                  aria-describedby={f['aria-describedby']}
                  aria-invalid={f['aria-invalid']}
                  value={name}
                  disabled={creating}
                  autoComplete="off"
                  onChange={(e) => { setName(e.target.value); setNameError(''); }}
                />
              )}
            </FormField>
            {/* Typed as MM/DD/YYYY or picked from the calendar. A day before today says 'Choose Nov 16, 2026 or later.'
                The second argument of onChange tells an empty field (no error) from a date typed wrong. */}
            <DateField
              id="date-field-expires"
              label="Expires on"
              value={expires}
              onChange={(day, detail) => { setExpires(day); setExpiresError(detail.error); }}
              min={today}
              disabled={creating}
              helperText="MM/DD/YYYY, or empty for no end date."
            />
            <Cluster>
              <Button size="medium" type="primary" state="enabled" label="Create Token" htmlType="submit" loading={creating} />
            </Cluster>
          </Form>
        )}
      </Stack>
    </Center>
  );
}
```

## Option: Typed only

Use when: The date is far from today and the person knows it, such as a date of birth.

Uses: `Button`, `Center`, `Cluster`, `DateField`, `Form`, `Heading`, `Stack`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Form from 'oneslash-design-system/components/form';
import DateField from 'oneslash-design-system/components/dateField';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple use a `DatePicker` with `.compact` style and a `ClosedRange` for the days that can be chosen; use `.wheel` for a date of birth. On Android use the Material date picker with text input on.
