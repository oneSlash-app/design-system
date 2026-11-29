'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Form from '../../components/form';
import FormField from '../../components/formField';
import TextField from '../../components/textField';
import DateField from '../../components/dateField';
import CopyField from '../../components/copyField';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';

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
              helperText="MM/DD/YYYY. Leave empty for no end date."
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
