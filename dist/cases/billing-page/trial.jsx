'use client';
import { useEffect, useRef, useState } from 'react';
import Modal from '../../components/modal';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Progress from '../../components/progress';
import Tag from '../../components/tag';
import Button from '../../components/button';
import EmptyBox from '../../components/emptyBox';
import SettingsSection from '../../components/settingsSection';
import TitleBar from '../../components/titleBar';
import { formatMoney } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app passes the router from its framework, such as Next's useRouter().
var router = { push: function (url) { return console.info("Go to ".concat(url)); } };
// A real app reads these from the server. The price and the members match the case 'Plan picker'.
var members = 3;
var pricePerMember = 8;
var trialEnds = 'Dec 1, 2026';
// A real app reads this from the server: null when no card is on file.
var card = 'Visa ending in 4821';
export default function BillingPageTrial() {
    var _a = useState(true), trial = _a[0], setTrial = _a[1];
    var _b = useState(false), confirmOpen = _b[0], setConfirmOpen = _b[1];
    var _c = useState(false), busy = _c[0], setBusy = _c[1];
    var timer = useRef();
    var planHeading = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // Escape, a click outside and Keep Trial all close it, except while the request runs.
    function handleClose() {
        if (busy)
            return;
        setConfirmOpen(false);
    }
    // Stands in for the request to the server. Cancel Trial is gone after it, so focus goes to the plan, which now reads Free.
    function cancelTrial() {
        if (busy)
            return;
        setBusy(true);
        timer.current = setTimeout(function () {
            setBusy(false);
            setConfirmOpen(false);
            setTrial(false);
            focusNext.current = function () { var _a; return (_a = planHeading.current) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); };
        }, 1200);
    }
    return (<Center width="page">
      <Stack gap="xlarge">
        <TitleBar title="Billing"/>
        <SettingsSection id="billing-page-trial-plan" title="Plan" description="What Acme pays for.">
          {trial ? (<Stack gap="small">
              <Cluster gap="small">
                <Heading ref={planHeading} tabIndex={-1} level={3} size="h6">Pro</Heading>
                <Tag variant="dot" size="small" color="info" label="Trial"/>
              </Cluster>
              <Paragraph size="body2" measure="none">{"Acme is on a free trial of Pro until ".concat(trialEnds, ".")}</Paragraph>
              {/* The day it ends, the amount then, and how it is counted. */}
              <Paragraph size="body2" measure="none">
                {"Then Acme pays ".concat(formatMoney(members * pricePerMember), " each month: ").concat(members, " members at ").concat(formatMoney(pricePerMember), " per member per month.")}
              </Paragraph>
              {card && (<Paragraph tone="secondary" size="body2" measure="none">{"Your card is charged ".concat(formatMoney(members * pricePerMember), " on ").concat(trialEnds, ".")}</Paragraph>)}
            </Stack>) : (<Stack gap="small">
              <Heading ref={planHeading} tabIndex={-1} level={3} size="h6">Free</Heading>
              <Paragraph size="body2" measure="none">{"".concat(formatMoney(0), " per month")}</Paragraph>
              <Paragraph tone="secondary" size="body2" measure="none">The trial ended. Nothing was charged.</Paragraph>
            </Stack>)}
          <Cluster gap="small">
            {!trial ? (<Button size="small" type="secondary" state="enabled" label="Change Plan" onClickButton={function () { return router.push('/settings/billing/plans'); }}/>) : card ? (<Button size="small" type="tertiary" state="enabled" label="Cancel Trial" onClickButton={function () { return setConfirmOpen(true); }}/>) : (
        // A real app hands off to its payment provider's own page here. The page never takes card details.
        <Button size="small" type="primary" state="enabled" label="Add Payment Method" aria-label="Add payment method, opens in a new tab" actionIcon="ExternalLink" href="https://acme.example/billing/payment-method" openInNewTab/>)}
          </Cluster>
        </SettingsSection>
        <SettingsSection id="billing-page-trial-usage" title="Usage" description="This month.">
          <Stack gap="medium">
            <Progress label="AI agent responses" value={312} max={1000} unit="responses"/>
            <Paragraph tone="secondary" size="body2" measure="none">Resets on Dec 1.</Paragraph>
            <Progress label="Members" value={members} max={null} unit="members"/>
          </Stack>
        </SettingsSection>
        <SettingsSection id="billing-page-trial-payment" title="Payment method" description="Pays for Acme's plan.">
          {card ? (<Surface padding="small">
              <Cluster justify="between" gap="medium">
                <Stack gap="small">
                  <Paragraph measure="none">{card}</Paragraph>
                  <Paragraph tone="secondary" size="body2" measure="none">Expires 08/28</Paragraph>
                </Stack>
                {/* A real app hands off to its payment provider's own page here. */}
                <Button size="small" type="tertiary" state="enabled" label="Update" aria-label={"Update ".concat(card, ", opens in a new tab")} actionIcon="ExternalLink" href="https://acme.example/billing/payment-method" openInNewTab/>
              </Cluster>
            </Surface>) : (<Paragraph measure="none">No payment method.</Paragraph>)}
        </SettingsSection>
        <SettingsSection id="billing-page-trial-invoices" title="Invoices" description="The last three.">
          {/* A trial has paid nothing yet. The line says when the first invoice arrives. */}
          <EmptyBox size="small" text="No invoices yet" secondText="Your first invoice appears here after your first payment."/>
        </SettingsSection>
      </Stack>
      <Modal isOpen={confirmOpen} size="small" title="Cancel Trial" onClose={handleClose} actions={<>
            {/* The safe choice says what it keeps, so no 'Cancel' sits beside 'Cancel Trial'. */}
            <Button size="small" type="tertiary" state={busy ? 'disabled' : 'enabled'} label="Keep Trial" onClickButton={handleClose}/>
            <Button size="small" type="primary" state="enabled" label="Cancel Trial" loading={busy} onClickButton={cancelTrial}/>
          </>}>
        <Paragraph measure="none">Acme moves to Free now. Nothing is charged.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">Its members and messages stay.</Paragraph>
      </Modal>
    </Center>);
}
