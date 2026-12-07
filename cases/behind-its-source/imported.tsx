'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Textarea from '../../components/textarea';
import Button from '../../components/button';
import Modal from '../../components/modal';
import VisuallyHidden from '../../components/visuallyHidden';
import { Center, Cluster, Stack } from '../../components/layout';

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
