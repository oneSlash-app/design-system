'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Textarea from '../../components/textarea';
import Alert from '../../components/alert';
import Button from '../../components/button';
import Surface from '../../components/surface';
import { Center, Cluster, Stack } from '../../components/layout';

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
