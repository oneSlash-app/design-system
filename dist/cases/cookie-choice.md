# Cookie choice

A site sets cookies it does not need to run, and asks the visitor whether it may.

For: a marketing site

## Do

- Ask only when the site sets a cookie it does not need. A cookie that keeps a person logged in needs no question.
- Put the banner in a `Surface` at the top of the page, in the normal flow, before the `SiteHeader`, so Tab reaches it first and it covers nothing.
- Name it with a `Heading level={2}` 'Cookies on Acme', and say in one `Paragraph` what each choice does: 'Acme uses cookies to keep you logged in. Accept All also allows cookies that count visits and cookies for marketing. Reject All turns both off.'
- Make Reject as easy as Accept: 'Accept All' and 'Reject All' are both secondary, side by side, then a tertiary 'Choose Cookies'.
- Remove the banner on any choice and move focus to the page's `main`. Give `PageShell` a `ref` and `tabIndex={-1}`.
- Show the choices in a `Modal` 'Cookie Settings' with one `Switch` for each kind: 'Needed to run the site' on and `disabled`, then 'Visit counts' and 'Marketing'.
- Leave every choice off until the visitor turns it on.
- Give the group one Save Button, 'Save Choices', with 'Cancel' beside it, as the rule 'A setting saves in place, or with one Save Button' says. Every Switch here waits for it, and none saves on its own.
- Keep it disabled until a switch changes from what was saved, then show 'Saved' in place of the label for 2 seconds. From the banner nothing is saved yet, so 'Save Choices' is enabled at once.
- Link 'Cookie Settings' in the footer to the page that holds the choice, such as the privacy page, and open the `Modal` there. The visitor can change the choice at any time.

## Don't

- Do not fix a banner over the page. It hides content at 375px and at 400% zoom.
- Do not make 'Accept' the only primary Button. Consent is not the page's main action.
- Do not block the page behind a wall until the visitor chooses.
- Do not turn a switch on before the visitor chooses.
- Do not hide Reject in the settings. It sits beside Accept.

## Option: Banner at the top of the page

Use when: The site sets cookies it does not need to run, such as for visit counts, and the visitor has not chosen yet.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Modal`, `PageShell`, `Paragraph`, `SiteHeader`, `Stack`, `Surface`, `Switch`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Surface from 'oneslash-design-system/components/surface';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import Modal from 'oneslash-design-system/components/modal';
import Switch from 'oneslash-design-system/components/switch';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import PageShell from 'oneslash-design-system/components/pageShell';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const links = [
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Docs', href: '#docs' },
];

export default function CookieChoiceBanner() {
  const [chosen, setChosen] = useState(false);
  const [choosing, setChoosing] = useState(false);
  // Every optional cookie starts off. Only the visitor turns one on.
  const [visits, setVisits] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const main = useRef<HTMLElement>(null);

  // The banner is gone, so focus moves to the page the visitor came to read.
  // This runs after the Modal has tried to give focus back to 'Choose Cookies', which is gone too.
  useEffect(() => {
    if (chosen) main.current?.focus({ preventScroll: true });
  }, [chosen]);

  // A real site keeps the choice in the browser, and sets a visit count or marketing cookie only when it is on.
  function choose(next: { visits: boolean; marketing: boolean }) {
    setVisits(next.visits);
    setMarketing(next.marketing);
    setChoosing(false);
    setChosen(true);
  }

  // Cancel puts every switch back off. The banner stays until the visitor chooses.
  function handleCancel() {
    setVisits(false);
    setMarketing(false);
    setChoosing(false);
  }

  return (
    <>
      {/* In the page flow, before the header, so Tab reaches it first. It never covers the page, and the page stays usable. */}
      {!chosen && (
        <Center width="page">
          <Surface padding="small">
            <Stack gap="medium">
              <Stack gap="small">
                <Heading level={2} size="h6">Cookies on Acme</Heading>
                <Paragraph size="body2" measure="none">Acme uses cookies to keep you logged in. Accept All also allows cookies that count visits and cookies for marketing. Reject All turns both off.</Paragraph>
              </Stack>
              {/* Accept and Reject have the same weight, side by side. Neither is the page's main action. */}
              <Cluster gap="small">
                <Button size="medium" type="secondary" state="enabled" label="Accept All" onClickButton={() => choose({ visits: true, marketing: true })} />
                <Button size="medium" type="secondary" state="enabled" label="Reject All" onClickButton={() => choose({ visits: false, marketing: false })} />
                <Button size="medium" type="tertiary" state="enabled" label="Choose Cookies" onClickButton={() => setChoosing(true)} />
              </Cluster>
            </Stack>
          </Surface>
        </Center>
      )}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={links}
        actions={<Button size="medium" type="tertiary" state="enabled" label="Log In" href="#log-in" />}
        phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
        mainId="cookie-choice-banner-main"
      />
      {/* tabIndex -1 lets the skip link and the banner move focus here. */}
      <PageShell ref={main} id="cookie-choice-banner-main" tabIndex={-1}>
        <Stack gap="large">
          <Heading level={1} size="h5">Share files and decide together</Heading>
          <Paragraph tone="secondary" measure="none">Acme keeps a small team&apos;s files, notes and decisions in one place.</Paragraph>
        </Stack>
      </PageShell>
      <Modal
        isOpen={choosing}
        size="small"
        title="Cookie Settings"
        onClose={handleCancel}
        actions={
          <>
            <Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={handleCancel} />
            {/* No choice is saved yet, so Save is enabled at once: saving every switch off is a choice. */}
            <Button size="small" type="primary" state="enabled" label="Save Choices" onClickButton={() => choose({ visits, marketing })} />
          </>
        }
      >
        <Stack gap="medium">
          <Switch id="cookie-choice-banner-needed" label="Needed to run the site" description="Keeps you logged in. Always on." checked disabled onChange={() => {}} />
          <Switch id="cookie-choice-banner-visits" label="Visit counts" checked={visits} onChange={setVisits} />
          <Switch id="cookie-choice-banner-marketing" label="Marketing" checked={marketing} onChange={setMarketing} />
        </Stack>
      </Modal>
    </>
  );
}
```

## Option: Settings from the footer

Use when: The visitor opens 'Cookie Settings' from the footer to change a choice.

Uses: `Button`, `Center`, `Heading`, `Modal`, `Paragraph`, `SiteFooter`, `Stack`, `Switch`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Modal from 'oneslash-design-system/components/modal';
import Switch from 'oneslash-design-system/components/switch';
import Button from 'oneslash-design-system/components/button';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import SiteFooter from 'oneslash-design-system/components/siteFooter';
import { Center, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

An app uses the system tracking prompt (App Tracking Transparency on Apple) and never a banner.
