# Copy that is behind its source

A person reads a document that was made from something else, such as a thread or a page in another tool. The source may have changed since.

For: an app

## Do

- Say under the title where the document came from and when: 'Written from this thread on Nov 12, 2026.'
- Say how far behind it is when the product can count it: '5 messages are newer.' Write '1 message is newer.' for one.
- Put a small 'Update' Button beside that line while messages are newer. Show no Button when nothing is newer. The line with its date is the status.
- Make 'Update' `loading` while the document is written again. It keeps its label and stays focusable.
- Show a `Skeleton` in place of the text while it works, and change the line to 'Updating the document.' Give the line `role="status"`, as the case 'Generated summary' does.
- Show the new text when it is ready. The line then reads 'Written from this thread on Nov 16, 2026.' and 'Update' is gone, so move focus to the document's heading, which has `tabIndex={-1}`.
- Keep the old text when an update fails, and say so in a warning `Alert` above it, as the case 'Refresh that failed' says: 'Could not update. Showing the document from Nov 12, 2026.' Pass 'Try Again' as its `action`. Do the same when a sync fails: 'Could not sync. Showing the copy from Nov 12, 2026.'
- Keep 'Update' where it is after a failure. Focus stays on it, and only one of 'Update' and 'Try Again' runs at a time.
- Move focus to the document's heading when 'Try Again' worked, because the line's Button and the `Alert` are gone.
- Name the tool for an imported document, with the date of the last sync: 'Imported from Notion on Nov 12, 2026.' Put 'Sync Again' beside it.
- Keep 'Sync Again' on an imported document at all times, because the product cannot see what changed in the other tool. It is `loading` while it works and keeps its label.
- Sync at once, with no confirm, when the copy was not edited. The line then shows the new date, and focus stays on 'Sync Again'. Show no toast.
- Confirm 'Sync Again' when the person edited the copy, as the rule 'A confirm says exactly what will happen' says. Title it 'Sync Again', label the action 'Sync', and say that the edits will be replaced and what is kept.
- Give that confirm's action `color="danger"` when the edits are not kept anywhere. Leave it plain only when the product keeps them, such as in a history, and the body says so. The confirm still shows then, because a history is not a one-press way back.
- Put focus back on 'Sync Again' when the confirm closes, on 'Cancel' and after the sync.
- Tell a screen reader that a sync worked in a hidden `role="status"` part: 'Synced with Notion.' The date in the line may not change.
- Ask in the same way before 'Update' replaces a document that a person edited by hand.
- Follow the rule 'An agent says what it is' when an agent writes the document.
- Follow the case 'Status of a connected source' for the state of the whole source. This case is for one document.

## Don't

- Do not update a document a person has edited without asking.
- Do not show a disabled Button as a status, such as a disabled 'Up to date'.
- Do not show a copy with no date. The date tells the person how old it is.
- Do not replace the old text with the error when an update fails.
- Do not change the label of a Button while it works, such as to 'Updating...' or 'Syncing...'.
- Do not update or sync by itself while a person is reading or editing the document.

## Option: Written from a thread

Use when: The document was written from a thread that has moved on.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Heading`, `List`, `Paragraph`, `Skeleton`, `Stack`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import Skeleton from 'oneslash-design-system/components/skeleton';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Version = { line: string; shownFrom: string; newer: number; goal: string; steps: string[] };

// A real app reads these from the server. The document was written on Nov 12, 2026, and five messages
// have come into the thread since. Nobody edited it by hand, so 'Update' needs no confirm.
const firstVersion: Version = {
  line: 'Written from this thread on Nov 12, 2026. 5 messages are newer.',
  shownFrom: 'Nov 12, 2026',
  newer: 5,
  goal: 'Ship the new billing page to ten customers by Nov 30, 2026.',
  steps: ['Finish the invoice list.', 'Test with ten customers.', 'Write the help page.'],
};

// What is written when the person asks again: it has read the five newer messages. Today is Nov 16, 2026.
const nextVersion: Version = {
  line: 'Written from this thread on Nov 16, 2026.',
  shownFrom: 'Nov 16, 2026',
  newer: 0,
  goal: 'Ship the new billing page to every customer by Dec 4, 2026.',
  steps: ['Finish the invoice list.', 'Test with five customers.', 'Write the help page.', 'Email every account owner.'],
};

export default function BehindItsSourceMadeHere() {
  const [version, setVersion] = useState(firstVersion);
  // Which Button is working. Only one of the two runs at a time.
  const [working, setWorking] = useState<'update' | 'try-again' | null>(null);
  const [failed, setFailed] = useState(false);
  const failedOnce = useRef(false);
  const request = useRef<ReturnType<typeof setTimeout>>();
  const heading = useRef<HTMLHeadingElement>(null);
  // A focus move that waits for the next render, when its target is on the page.
  const focusNext = useRef<() => void>();

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // Stops the request if the example goes away.
  useEffect(() => () => clearTimeout(request.current), []);

  // 'Update' and 'Try Again' both write the document again. Nothing updates without a press.
  function update(from: 'update' | 'try-again') {
    if (working) return;
    setWorking(from);
    // Stands in for the request to the server.
    request.current = setTimeout(() => {
      setWorking(null);
      // Stands in for a failure, once: the first request fails. The old text comes back, and 'Update' keeps focus.
      if (!failedOnce.current) {
        failedOnce.current = true;
        setFailed(true);
        return;
      }
      setFailed(false);
      setVersion(nextVersion);
      // The Button that was pressed is gone, so focus goes to the document's heading.
      focusNext.current = () => heading.current?.focus();
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading ref={heading} level={1} size="h5" tabIndex={-1}>Launch plan</Heading>
          <Cluster justify="between">
            {/* Where the document came from, when, and how far behind it is. A polite status, so a screen reader hears each change. */}
            <Paragraph id="behind-its-source-made-here-line" role="status" size="body2" tone="secondary" measure="none">
              {working ? 'Updating the document.' : version.line}
            </Paragraph>
            {/* 'Update' shows only while messages are newer. With nothing newer there is no Button: the line is the status. */}
            {version.newer > 0 && (
              <Button
                size="small"
                type="secondary"
                state={working === 'try-again' ? 'disabled' : 'enabled'}
                label="Update"
                loading={working === 'update'}
                onClickButton={() => update('update')}
              />
            )}
          </Cluster>
        </Stack>
        {/* A failed update keeps the old text and says how old it is. The line stays until an update works. */}
        {failed && (
          <Alert
            id="behind-its-source-made-here-alert"
            type="warning"
            variant="inline"
            autoDismiss={false}
            message={`Could not update. Showing the document from ${version.shownFrom}.`}
            action={
              <Button
                size="small"
                type="secondary"
                state={working === 'update' ? 'disabled' : 'enabled'}
                label="Try Again"
                loading={working === 'try-again'}
                onClickButton={() => update('try-again')}
              />
            }
          />
        )}
        {working ? (
          // The line above says what is happening, so the Skeleton needs no label of its own.
          <Skeleton variant="text" lines={5} />
        ) : (
          <Stack gap="medium">
            <Paragraph measure="none">{version.goal}</Paragraph>
            <Heading level={2} size="subtitle1">Steps</Heading>
            <List marker="number" items={version.steps} />
          </Stack>
        )}
      </Stack>
    </Center>
  );
}
```

## Option: Imported from another tool

Use when: The document came from another tool.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Modal`, `Paragraph`, `Stack`, `Textarea`, `VisuallyHidden`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Textarea from 'oneslash-design-system/components/textarea';
import Button from 'oneslash-design-system/components/button';
import Modal from 'oneslash-design-system/components/modal';
import VisuallyHidden from 'oneslash-design-system/components/visuallyHidden';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const tool = 'Notion';

// A real app reads these from the server. The copy was imported on Nov 12, 2026.
const importedText = 'Ship the new billing page to ten customers by Nov 30, 2026.\nThen ship it to everyone.';
// What the page in the other tool says today, Nov 16, 2026. The product cannot see this until it syncs.
const sourceText = 'Ship the new billing page to five customers by Nov 30, 2026.\nThen ship it to everyone by Dec 4, 2026.';

export default function BehindItsSourceImported() {
  // The text in the field. A real app saves it as its editor does.
  const [text, setText] = useState(importedText);
  // The text the last sync brought. The copy is edited when the field differs from it.
  const [syncedText, setSyncedText] = useState(importedText);
  const [syncedOn, setSyncedOn] = useState('Nov 12, 2026');
  const [confirming, setConfirming] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [said, setSaid] = useState('');
  const request = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away.
  useEffect(() => () => clearTimeout(request.current), []);

  const edited = text !== syncedText;

  function sync() {
    if (syncing) return;
    setSyncing(true);
    setSaid('');
    // Stands in for the request to the other tool.
    request.current = setTimeout(() => {
      setSyncing(false);
      setText(sourceText);
      setSyncedText(sourceText);
      setSyncedOn('Nov 16, 2026');
      // The Modal, when it was open, closes and puts focus back on 'Sync Again', which is still on the page.
      setConfirming(false);
      setSaid(`Synced with ${tool}.`);
    }, 1200);
  }

  // A copy nobody edited syncs at once. An edited copy asks first, because the sync replaces the edits.
  function syncAgain() {
    if (syncing) return;
    if (edited) setConfirming(true);
    else sync();
  }

  // Escape, a click outside and Cancel all close the confirm, except while the sync runs.
  function closeConfirm() {
    if (syncing) return;
    setConfirming(false);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Launch plan</Heading>
          <Cluster justify="between">
            {/* The tool and the date of the last sync. The line is the status, so 'Sync Again' never changes its label. */}
            <Paragraph id="behind-its-source-imported-line" size="body2" tone="secondary" measure="none">
              Imported from {tool} on {syncedOn}.
            </Paragraph>
            {/* Always there: the product cannot see what changed in the other tool. Loading only for a sync with no confirm. */}
            <Button
              size="small"
              type="secondary"
              state="enabled"
              label="Sync Again"
              loading={syncing && !confirming}
              aria-describedby="behind-its-source-imported-line"
              onClickButton={syncAgain}
            />
          </Cluster>
        </Stack>
        <Textarea id="behind-its-source-imported-text" label="Document" value={text} disabled={syncing} onChange={(e) => setText(e.target.value)} />
        {/* A polite status, on the page before its text is set. */}
        <VisuallyHidden id="behind-its-source-imported-status" role="status">{said}</VisuallyHidden>
      </Stack>
      <Modal
        isOpen={confirming}
        size="small"
        title="Sync Again"
        onClose={closeConfirm}
        actions={
          <>
            <Button size="small" type="tertiary" state={syncing ? 'disabled' : 'enabled'} label="Cancel" onClickButton={closeConfirm} />
            {/* The edits are not kept anywhere, so the action is a danger Button. */}
            <Button size="small" type="primary" color="danger" state="enabled" label="Sync" loading={syncing} onClickButton={sync} />
          </>
        }
      >
        <Paragraph measure="none">This replaces your edits to &apos;Launch plan&apos; with the page from {tool}. Your edits are not kept.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">The page in {tool} is not changed.</Paragraph>
      </Modal>
    </Center>
  );
}
```

## Native

On Apple put the line under the title as secondary `Text` with a bordered `Button`, and ask with a `confirmationDialog` before a sync replaces edits. On Android use a `Text` with a `TextButton`, and an `AlertDialog` for the confirm.
