'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Form from '../../components/form';
import DateField from '../../components/dateField';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';
// "Today" in this example. A real app passes its own today as `max`, as 'YYYY-MM-DD'.
var today = '2026-11-16';
export default function DateFieldTyped() {
    // The day as 'YYYY-MM-DD'
    var _a = useState('1990-04-12'), saved = _a[0], setSaved = _a[1];
    var _b = useState('1990-04-12'), birth = _b[0], setBirth = _b[1];
    // The field's own message for a date typed wrong or after today. While it is set, nothing is saved.
    var _c = useState(null), birthError = _c[0], setBirthError = _c[1];
    // The form's message for an empty field
    var _d = useState(''), error = _d[0], setError = _d[1];
    var _e = useState(false), saving = _e[0], setSaving = _e[1];
    var _f = useState(false), justSaved = _f[0], setJustSaved = _f[1];
    var timers = useRef([]);
    var savedTimer = useRef();
    // Stops the request and the 'Saved' if the example goes away before they end.
    useEffect(function () { return function () {
        timers.current.forEach(clearTimeout);
        clearTimeout(savedTimer.current);
    }; }, []);
    function handleSave() {
        if (saving || birthError)
            return;
        if (!birth) {
            setError('Enter your date of birth as MM/DD/YYYY.');
            return;
        }
        setError('');
        setSaving(true);
        // Stands in for the request to the server.
        timers.current.push(setTimeout(function () {
            setSaving(false);
            setSaved(birth);
            setJustSaved(true);
            clearTimeout(savedTimer.current);
            savedTimer.current = setTimeout(function () { return setJustSaved(false); }, 2000);
        }, 1200));
    }
    var changed = birth !== saved;
    return (<Center width="form">
      <Stack gap="large">
        <Heading level={1} size="h5">Personal details</Heading>
        <Form aria-label="Personal details" gap="large" onSubmit={handleSave}>
          {/* Typed only: a date of birth is years away, where paging a calendar would take too long */}
          <DateField id="date-field-birth" label="Date of birth" value={birth} onChange={function (day, detail) { setBirth(day); setBirthError(detail.error); setJustSaved(false); setError(''); }} max={today} required calendar={false} disabled={saving} errorText={error || undefined}/>
          <Cluster>
            <Button size="medium" type="primary" state={changed || saving ? 'enabled' : 'disabled'} label={justSaved ? 'Saved' : 'Save'} htmlType="submit" loading={saving}/>
          </Cluster>
        </Form>
      </Stack>
    </Center>);
}
