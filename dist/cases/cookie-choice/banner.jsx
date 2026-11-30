'use client';
import { useEffect, useRef, useState } from 'react';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import Modal from '../../components/modal';
import Switch from '../../components/switch';
import SiteHeader from '../../components/siteHeader';
import PageShell from '../../components/pageShell';
import { Center, Cluster, Stack } from '../../components/layout';
var links = [
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Docs', href: '#docs' },
];
export default function CookieChoiceBanner() {
    var _a = useState(false), chosen = _a[0], setChosen = _a[1];
    var _b = useState(false), choosing = _b[0], setChoosing = _b[1];
    // Every optional cookie starts off. Only the visitor turns one on.
    var _c = useState(false), visits = _c[0], setVisits = _c[1];
    var _d = useState(false), marketing = _d[0], setMarketing = _d[1];
    var main = useRef(null);
    // The banner is gone, so focus moves to the page the visitor came to read.
    // This runs after the Modal has tried to give focus back to 'Choose Cookies', which is gone too.
    useEffect(function () {
        var _a;
        if (chosen)
            (_a = main.current) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true });
    }, [chosen]);
    // A real site keeps the choice in the browser, and sets a visit count or marketing cookie only when it is on.
    function choose(next) {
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
    return (<>
      {/* In the page flow, before the header, so Tab reaches it first. It never covers the page, and the page stays usable. */}
      {!chosen && (<Center width="page">
          <Surface padding="small">
            <Stack gap="medium">
              <Stack gap="small">
                <Heading level={2} size="h6">Cookies on Acme</Heading>
                <Paragraph size="body2" measure="none">Acme uses cookies to keep you logged in. Accept All also allows cookies that count visits and cookies for marketing. Reject All turns both off.</Paragraph>
              </Stack>
              {/* Accept and Reject have the same weight, side by side. Neither is the page's main action. */}
              <Cluster gap="small">
                <Button size="medium" type="secondary" state="enabled" label="Accept All" onClickButton={function () { return choose({ visits: true, marketing: true }); }}/>
                <Button size="medium" type="secondary" state="enabled" label="Reject All" onClickButton={function () { return choose({ visits: false, marketing: false }); }}/>
                <Button size="medium" type="tertiary" state="enabled" label="Choose Cookies" onClickButton={function () { return setChoosing(true); }}/>
              </Cluster>
            </Stack>
          </Surface>
        </Center>)}
      <SiteHeader brand={{ href: '#top', name: 'Acme' }} links={links} actions={<Button size="medium" type="tertiary" state="enabled" label="Log In" href="#log-in"/>} phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up"/>} mainId="cookie-choice-banner-main"/>
      {/* tabIndex -1 lets the skip link and the banner move focus here. */}
      <PageShell ref={main} id="cookie-choice-banner-main" tabIndex={-1}>
        <Stack gap="large">
          <Heading level={1} size="h5">Share files and decide together</Heading>
          <Paragraph tone="secondary" measure="none">Acme keeps a small team&apos;s files, notes and decisions in one place.</Paragraph>
        </Stack>
      </PageShell>
      <Modal isOpen={choosing} size="small" title="Cookie Settings" onClose={handleCancel} actions={<>
            <Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={handleCancel}/>
            {/* No choice is saved yet, so Save is enabled at once: saving every switch off is a choice. */}
            <Button size="small" type="primary" state="enabled" label="Save Choices" onClickButton={function () { return choose({ visits: visits, marketing: marketing }); }}/>
          </>}>
        <Stack gap="medium">
          <Switch id="cookie-choice-banner-needed" label="Needed to run the site" description="Keeps you logged in. Always on." checked disabled onChange={function () { }}/>
          <Switch id="cookie-choice-banner-visits" label="Visit counts" checked={visits} onChange={setVisits}/>
          <Switch id="cookie-choice-banner-marketing" label="Marketing" checked={marketing} onChange={setMarketing}/>
        </Stack>
      </Modal>
    </>);
}
