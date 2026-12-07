# Edit conflict

A person presses Save on something they edited, and someone else saved their own changes to it first.

For: an app

## Do

- Refuse the save when someone else saved first, and keep the person's text in the field until they choose.
- Show an error `Alert` by the Save Button: 'Ben Carter changed this plan at 2:40 PM. Your changes are not saved.' Make it `variant="inline"` with `autoDismiss={false}` and no close button. It names who changed it and when, and says that the person's changes are not saved.
- Keep the Save Button in its place while the conflict is open, `state="disabled"` with `focusableWhenDisabled`, so focus stays on it. Point it at the Alert with `aria-describedby`.
- Offer 'Copy My Text' and 'Load Their Version' under the Alert for a short text. 'Copy My Text' reads 'Copied' for 2 seconds. Say so in a line under the Buttons when the clipboard refuses, in the words of the case 'More menu': 'Copying is blocked here. Select your text in the field and copy it.'
- Let the person read the other version with 'Load Their Version' and come back to their own with 'Undo'. With a short text, going back and forth is quick.
- Show a `Diff` of their version against the person's text for a long document: `diffLines(theirs, mine)` with `wrap`. Say above it what the marks mean. It compares line by line, so a paragraph with one changed word shows whole, once removed and once added.
- Offer 'Save Mine Over Theirs' and 'Discard Mine' under the `Diff`.
- Confirm 'Save Mine Over Theirs' as the rule 'A confirm says exactly what will happen' says. Title it 'Save Mine Over Theirs', label the action 'Save', name whose changes are replaced and say what is kept.
- Give that confirm's action `color="danger"` when the other person's version is not kept anywhere. Leave it plain only when the product keeps that version, such as in a history, and the body says so.
- Close the Modal when that save works. The Alert goes away, the Save Button reads 'Saved' for 2 seconds, and focus goes to it.
- Replace the field at once on 'Load Their Version' or 'Discard Mine', with no confirm, and keep the person's text. Show one line, "Your text was replaced with Ben Carter's version.", with 'Undo', as the case 'Undo' says. Focus goes to 'Undo', because the Button that was pressed is gone. After 'Undo', focus goes back to that Button.
- Keep the person's text, and the line with 'Undo', until they save or leave. Typing in the field does not take the line away.
- Say in the line what 'Undo' costs: 'Undo puts your text back and replaces what is in the field.' Anything typed since the load is lost on 'Undo', and the person's own text is lost on Save.
- Keep the person's text through a reload. Store the draft on the device until it is saved or discarded.

## Don't

- Do not merge the two versions by itself.
- Do not lose the person's text on a reload.
- Do not say only 'Refresh and try again'.
- Do not replace someone else's changes without a confirm.
- Do not ask for a confirm on 'Load Their Version' or 'Discard Mine'. The person's text can be put back, so offer 'Undo'.
- Do not close the Alert on a timer or give it a close button. The conflict stays until the person chooses.

## Option: Keep my text and choose

Use when: The text is short, where reading both versions is quick.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Heading`, `Paragraph`, `Stack`, `Surface`, `Textarea`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Textarea from 'oneslash-design-system/components/textarea';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import Surface from 'oneslash-design-system/components/surface';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the server. Ben Carter saved his version at 2:40 PM, while Dana Lee was typing hers.
const other = 'Ben Carter';
const theirs = 'Ship the new billing page to ten customers by Nov 30, 2026, then to everyone.';
const mine = 'Ship the new billing page to every customer by Dec 4, 2026.';

export default function EditConflictKeepMine() {
  // Opens on the conflict, as if the person just pressed Save and the server refused it.
  const [conflict, setConflict] = useState(true);
  // The person's text stays in the field until they choose.
  const [text, setText] = useState(mine);
  // What the server holds. Save is for a text that differs from it.
  const [savedText, setSavedText] = useState(theirs);
  // The person's text, kept after 'Load Their Version' so that 'Undo' can put it back.
  const [setAside, setSetAside] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyBlocked, setCopyBlocked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const request = useRef<ReturnType<typeof setTimeout>>();
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();
  const savedTimer = useRef<ReturnType<typeof setTimeout>>();
  // The clipboard answers later; by then the example may be gone.
  const mounted = useRef(true);
  const loadButton = useRef<Focusable>(null);
  const undoButton = useRef<Focusable>(null);
  // A focus move that waits for the next render, when its target is on the page.
  const focusNext = useRef<() => void>();

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // Stops the timers if the example goes away.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(request.current);
      clearTimeout(copyTimer.current);
      clearTimeout(savedTimer.current);
    };
  }, []);

  // An edit does not end the line with 'Undo': the person's text is kept until they save or leave.
  // A real app also keeps the draft on the device as the person types, so a reload does not lose it.
  function change(value: string) {
    setText(value);
    setSaved(false);
  }

  // Reads 'Copied' only when the text reached the clipboard. When the browser has no clipboard or refuses,
  // a line says to copy by hand, and the label stays as it is.
  function copy() {
    clearTimeout(copyTimer.current);
    setCopied(false);
    const blocked = () => {
      if (mounted.current) setCopyBlocked(true);
    };
    if (!navigator.clipboard) return blocked();
    navigator.clipboard.writeText(text).then(() => {
      if (!mounted.current) return;
      setCopyBlocked(false);
      setCopied(true);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    }, blocked);
  }

  // No confirm: the person's text is kept, so the press can be undone. The pressed Button is gone, so focus goes to 'Undo'.
  function loadTheirs() {
    setSetAside(text);
    setText(theirs);
    setSavedText(theirs);
    setConflict(false);
    setCopyBlocked(false);
    focusNext.current = () => undoButton.current?.focus();
  }

  // The person's text is back in the field, in place of anything typed since, and the conflict is open again.
  // Focus goes back to the Button that was pressed.
  function undo() {
    if (setAside === null) return;
    setText(setAside);
    setSetAside(null);
    setConflict(true);
    focusNext.current = () => loadButton.current?.focus();
  }

  function save() {
    if (saving || conflict || text === savedText) return;
    setSaving(true);
    // Stands in for the request to the server. A real app sends the version the text was based on, and the
    // server refuses the save when someone else has saved since.
    request.current = setTimeout(() => {
      setSaving(false);
      setSavedText(text);
      setSetAside(null);
      setSaved(true);
      savedTimer.current = setTimeout(() => setSaved(false), 2000);
    }, 900);
  }

  const canSave = !conflict && (saving || text !== savedText);

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        <Textarea id="edit-conflict-keep-mine-goal" label="Goal" value={text} onChange={(e) => change(e.target.value)} />
        {conflict && (
          <Stack gap="small">
            {/* Who changed it, when, and that nothing was saved. It stays until the person chooses: no close button and no timer. */}
            <Alert
              id="edit-conflict-keep-mine-alert"
              type="error"
              variant="inline"
              autoDismiss={false}
              message={`${other} changed this plan at 2:40 PM. Your changes are not saved.`}
            />
            <Cluster gap="small">
              {/* Only success changes a label: 'Copied' for 2 seconds. */}
              <Button size="small" type="secondary" state="enabled" label={copied ? 'Copied' : 'Copy My Text'} onClickButton={copy} />
              <Button ref={loadButton} size="small" type="secondary" state="enabled" label="Load Their Version" onClickButton={loadTheirs} />
            </Cluster>
            {copyBlocked && (
              <Paragraph id="edit-conflict-keep-mine-copy-blocked" role="status" size="body2" tone="secondary" measure="none">
                Copying is blocked here. Select your text in the field and copy it.
              </Paragraph>
            )}
          </Stack>
        )}
        {/* The line stays until the person saves or leaves, through any typing. It has no timer, and it says what 'Undo' costs. */}
        {setAside !== null && (
          <Surface tone="panel" padding="small" align="start">
            <Cluster justify="between">
              <Stack gap="small">
                <Paragraph size="body2" measure="none">Your text was replaced with {other}&apos;s version.</Paragraph>
                <Paragraph size="caption" tone="secondary" measure="none">Undo puts your text back and replaces what is in the field.</Paragraph>
              </Stack>
              <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label={`Undo loading ${other}'s version`} onClickButton={undo} />
            </Cluster>
          </Surface>
        )}
        <Cluster>
          {/* While the conflict is open there is nothing to save, and the Alert says why. It keeps focus all the same. */}
          <Button
            size="small"
            type="primary"
            state={canSave ? 'enabled' : 'disabled'}
            focusableWhenDisabled
            label={saved ? 'Saved' : 'Save'}
            loading={saving}
            aria-describedby={conflict ? 'edit-conflict-keep-mine-alert' : undefined}
            onClickButton={save}
          />
        </Cluster>
      </Stack>
    </Center>
  );
}
```

## Option: Compare the two versions

Use when: The text is a long document, compared line by line.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Diff`, `Heading`, `Modal`, `Paragraph`, `Stack`, `Surface`, `Textarea`, `diffLines`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Textarea from 'oneslash-design-system/components/textarea';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import Diff, { diffLines } from 'oneslash-design-system/components/diff';
import Modal from 'oneslash-design-system/components/modal';
import Surface from 'oneslash-design-system/components/surface';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the server. Ben Carter saved his version at 2:40 PM, while Dana Lee was typing hers.
const other = 'Ben Carter';
const theirs = [
  'Goal: ship the new billing page to every customer by Dec 11, 2026.',
  '',
  'Steps',
  '1. Finish the invoice table.',
  '2. Test with ten customers.',
  '3. Write the help article.',
  '4. Email every account owner.',
  '5. Turn it on for everyone.',
  '',
  'Owner: Dana Lee',
].join('\n');
const mine = [
  'Goal: ship the new billing page to every customer by Dec 4, 2026.',
  '',
  'Steps',
  '1. Finish the invoice table.',
  '2. Test with five customers.',
  '3. Write the help article.',
  '4. Turn it on for everyone.',
  '',
  'Owner: Dana Lee',
].join('\n');

export default function EditConflictCompare() {
  // Opens on the conflict, as if the person just pressed Save and the server refused it.
  const [conflict, setConflict] = useState(true);
  // The person's text stays in the field until they choose.
  const [text, setText] = useState(mine);
  // What the server holds. Save is for a text that differs from it.
  const [savedText, setSavedText] = useState(theirs);
  // The person's text, kept after 'Discard Mine' so that 'Undo' can put it back.
  const [setAside, setSetAside] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const request = useRef<ReturnType<typeof setTimeout>>();
  const savedTimer = useRef<ReturnType<typeof setTimeout>>();
  const saveButton = useRef<Focusable>(null);
  const discardButton = useRef<Focusable>(null);
  const undoButton = useRef<Focusable>(null);
  // A focus move that waits for the next render, when its target is on the page.
  const focusNext = useRef<() => void>();

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // Stops the timers if the example goes away.
  useEffect(() => () => {
    clearTimeout(request.current);
    clearTimeout(savedTimer.current);
  }, []);

  // An edit does not end the line with 'Undo': the person's text is kept until they save or leave.
  // A real app also keeps the draft on the device as the person types, so a reload does not lose it.
  function change(value: string) {
    setText(value);
    setSaved(false);
  }

  // Stands in for the request to the server. A real app sends the version the text was based on, and the
  // server refuses the save when someone else has saved since.
  function send(after: () => void) {
    setSaving(true);
    request.current = setTimeout(() => {
      setSaving(false);
      setSavedText(text);
      setSetAside(null);
      setSaved(true);
      savedTimer.current = setTimeout(() => setSaved(false), 2000);
      after();
    }, 900);
  }

  function save() {
    if (saving || conflict || text === savedText) return;
    send(() => {});
  }

  // Escape, a click outside and Cancel all close the confirm, except while the save runs.
  function closeConfirm() {
    if (saving) return;
    setConfirming(false);
  }

  // The one press that replaces someone else's changes, and it is confirmed. When it works the conflict is over:
  // the Modal closes, and the Button that opened it is gone, so `returnFocus` sends focus to Save.
  function saveMine() {
    if (saving) return;
    send(() => {
      setConflict(false);
      setConfirming(false);
    });
  }

  // No confirm: the person's text is kept, so the press can be undone. The pressed Button is gone, so focus goes to 'Undo'.
  function discardMine() {
    setSetAside(text);
    setText(theirs);
    setSavedText(theirs);
    setConflict(false);
    focusNext.current = () => undoButton.current?.focus();
  }

  // The person's text is back in the field, in place of anything typed since, and the conflict is open again.
  // Focus goes back to the Button that was pressed.
  function undo() {
    if (setAside === null) return;
    setText(setAside);
    setSetAside(null);
    setConflict(true);
    focusNext.current = () => discardButton.current?.focus();
  }

  const canSave = !conflict && (saving || text !== savedText);

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        <Textarea id="edit-conflict-compare-plan" label="Plan" maxRows={12} value={text} onChange={(e) => change(e.target.value)} />
        {conflict && (
          <Stack gap="medium">
            {/* Who changed it, when, and that nothing was saved. It stays until the person chooses: no close button and no timer. */}
            <Alert
              id="edit-conflict-compare-alert"
              type="error"
              variant="inline"
              autoDismiss={false}
              message={`${other} changed this plan at 2:40 PM. Your changes are not saved.`}
            />
            <Paragraph size="body2" tone="secondary" measure="none">
              Lines marked - are in {other}&apos;s version and not in yours. Saving yours removes them. Lines marked + are only in yours.
            </Paragraph>
            {/* Their version against the text in the field, line by line. It follows the field as the person types. */}
            <Diff id="edit-conflict-compare" label={`${other}'s version against yours`} lines={diffLines(theirs, text)} wrap emptyText="Your text is the same as their version." />
            <Cluster gap="small">
              <Button size="small" type="secondary" state="enabled" label="Save Mine Over Theirs" onClickButton={() => setConfirming(true)} />
              <Button ref={discardButton} size="small" type="secondary" state="enabled" label="Discard Mine" onClickButton={discardMine} />
            </Cluster>
          </Stack>
        )}
        {/* The line stays until the person saves or leaves, through any typing. It has no timer, and it says what 'Undo' costs. */}
        {setAside !== null && (
          <Surface tone="panel" padding="small" align="start">
            <Cluster justify="between">
              <Stack gap="small">
                <Paragraph size="body2" measure="none">Your text was replaced with {other}&apos;s version.</Paragraph>
                <Paragraph size="caption" tone="secondary" measure="none">Undo puts your text back and replaces what is in the field.</Paragraph>
              </Stack>
              <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label="Undo discarding your text" onClickButton={undo} />
            </Cluster>
          </Surface>
        )}
        <Cluster>
          {/* While the conflict is open there is nothing to save, and the Alert says why. It keeps focus all the same. */}
          <Button
            ref={saveButton}
            size="small"
            type="primary"
            state={canSave ? 'enabled' : 'disabled'}
            focusableWhenDisabled
            label={saved ? 'Saved' : 'Save'}
            loading={saving && !confirming}
            aria-describedby={conflict ? 'edit-conflict-compare-alert' : undefined}
            onClickButton={save}
          />
        </Cluster>
      </Stack>
      <Modal
        isOpen={confirming}
        size="small"
        title="Save Mine Over Theirs"
        onClose={closeConfirm}
        returnFocus={() => saveButton.current}
        actions={
          <>
            <Button size="small" type="tertiary" state={saving ? 'disabled' : 'enabled'} label="Cancel" onClickButton={closeConfirm} />
            <Button size="small" type="primary" state="enabled" label="Save" loading={saving} onClickButton={saveMine} />
          </>
        }
      >
        <Paragraph measure="none">This replaces the changes {other} made at 2:40 PM with your text.</Paragraph>
        {/* Their version is kept, and the body says so. That is why 'Save' is not a danger Button here. */}
        <Paragraph tone="secondary" size="body2" measure="none">{other}&apos;s version stays in the plan&apos;s history.</Paragraph>
      </Modal>
    </Center>
  );
}
```

## Native

On Apple keep the person's text in the editor and ask with a system `.alert` that names who changed it and when. On Android use an `AlertDialog` with the same words. Neither merges by itself.
