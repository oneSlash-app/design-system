'use client';
import { useEffect, useRef, useState } from 'react';
import Modal from '../../components/modal';
import Switch from '../../components/switch';
import Button from '../../components/button';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import SiteFooter from '../../components/siteFooter';
import { Center, Stack } from '../../components/layout';

type Choices = { visits: boolean; marketing: boolean };

export default function CookieChoiceSettings() {
  // Opens on the Modal, as if the visitor just chose 'Cookie Settings' in the footer.
  const [open, setOpen] = useState(true);
  // The visitor's last choice, kept in the browser. Here they chose Reject All, so every optional cookie is off.
  const [saved, setSaved] = useState<Choices>({ visits: false, marketing: false });
  const [draft, setDraft] = useState<Choices>(saved);
  const [justSaved, setJustSaved] = useState(false);
  const savedTimer = useRef<ReturnType<typeof setTimeout>>();
  // Save is disabled while the switches match what was saved, and while 'Saved' shows it stays enabled.
  const changed = draft.visits !== saved.visits || draft.marketing !== saved.marketing;

  // Stops the 'Saved' timer if the example goes away before it ends.
  useEffect(() => () => clearTimeout(savedTimer.current), []);

  // One Save for the group. The choice is kept in the browser, so it saves at once, and 'Saved' shows for 2 seconds.
  // A press while 'Saved' shows and nothing changed does nothing.
  function handleSave() {
    if (!changed) return;
    setSaved(draft);
    setJustSaved(true);
    clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setJustSaved(false), 2000);
  }

  // Cancel, Escape and a click outside drop what was not saved.
  function handleClose() {
    setDraft(saved);
    setJustSaved(false);
    setOpen(false);
  }

  return (
    <>
      <Stack gap="huge">
        <Center width="page">
          <Stack gap="large">
            <Heading level={1} size="h5">Privacy</Heading>
            <Paragraph tone="secondary" measure="none">Acme uses cookies to keep you logged in. Visit counts and marketing stay off until you turn them on.</Paragraph>
          </Stack>
        </Center>
        {/* The footer's 'Cookie Settings' link comes to this page, which opens the Modal. The visitor can change the choice at any time. */}
        <SiteFooter
          brand={{ href: '#top', name: 'Acme' }}
          links={[
            { label: 'Terms', href: '#terms' },
            { label: 'Privacy', href: '#privacy' },
            { label: 'Cookie Settings', href: '#cookie-settings' },
          ]}
          legal="© 2026 Acme. All rights reserved."
        />
      </Stack>
      <Modal
        isOpen={open}
        size="small"
        title="Cookie Settings"
        onClose={handleClose}
        actions={
          <>
            <Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={handleClose} />
            <Button size="small" type="primary" state={changed || justSaved ? 'enabled' : 'disabled'} label={justSaved ? 'Saved' : 'Save Choices'} onClickButton={handleSave} />
          </>
        }
      >
        <Stack gap="medium">
          <Switch id="cookie-choice-settings-needed" label="Needed to run the site" description="Keeps you logged in. Always on." checked disabled onChange={() => {}} />
          <Switch id="cookie-choice-settings-visits" label="Visit counts" checked={draft.visits} onChange={(visits) => setDraft((d) => ({ ...d, visits }))} />
          <Switch id="cookie-choice-settings-marketing" label="Marketing" checked={draft.marketing} onChange={(marketing) => setDraft((d) => ({ ...d, marketing }))} />
        </Stack>
      </Modal>
    </>
  );
}
