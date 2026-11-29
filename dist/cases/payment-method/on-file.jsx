'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Alert from '../../components/alert';
import Modal from '../../components/modal';
import Surface from '../../components/surface';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import SettingsSection from '../../components/settingsSection';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server. Only the brand, the last four digits and the expiry ever reach the page.
var card = { brand: 'Visa', last4: '4821', month: 8, year: 2028 };
var today = { month: 11, year: 2026 };
var plan = 'Free';
// A paid plan needs a card, so Remove is not offered. The Free plan needs none.
var planNeedsCard = plan !== 'Free';
var monthsLeft = (card.year - today.year) * 12 + (card.month - today.month);
var expiry = "".concat(String(card.month).padStart(2, '0'), "/").concat(String(card.year % 100).padStart(2, '0'));
var name = "".concat(card.brand, " ending in ").concat(card.last4);
export default function PaymentMethodOnFile() {
    var _a = useState(false), removed = _a[0], setRemoved = _a[1];
    var _b = useState(false), confirming = _b[0], setConfirming = _b[1];
    var _c = useState(false), removing = _c[0], setRemoving = _c[1];
    var timer = useRef();
    var toastIds = useRef([]);
    var addRef = useRef(null);
    // On unmount it stops the request and closes every toast it opened.
    useEffect(function () { return function () {
        clearTimeout(timer.current);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    // The Remove Button is gone with the card, so focus moves to what takes its place.
    useEffect(function () {
        var _a;
        if (removed)
            (_a = addRef.current) === null || _a === void 0 ? void 0 : _a.focus();
    }, [removed]);
    // Escape, a click outside and Cancel all close it, except while the request runs. The Modal gives focus back to Remove.
    function handleClose() {
        if (removing)
            return;
        setConfirming(false);
    }
    function handleRemove() {
        if (removing)
            return;
        setRemoving(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setRemoving(false);
            setConfirming(false);
            setRemoved(true);
            toastIds.current.push(toast({ type: 'success', message: "".concat(name, " removed.") }));
        }, 1200);
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <SettingsSection title="Payment method" description="Pays for Acme's plan.">
        {removed ? (<Stack gap="medium" align="start">
            <Paragraph measure="none">No payment method.</Paragraph>
            {/* A real app hands off to its payment provider's own page here. The page never takes card details. */}
            <Button ref={addRef} size="small" type="secondary" state="enabled" label="Add Payment Method" aria-label="Add payment method, opens in a new tab" actionIcon="ExternalLink" href="https://acme.example/billing/payment-method" openInNewTab/>
          </Stack>) : (<Stack gap="medium">
            {/* A month ahead of the expiry, the page says so. */}
            {monthsLeft <= 1 && monthsLeft >= 0 && (<Alert type="warning" variant="inline" autoDismiss={false} message={"This card expires on ".concat(expiry, ". Update it before then.")}/>)}
            <Surface padding="small">
              <Cluster justify="between" gap="medium">
                <Stack gap="small">
                  <Paragraph measure="none">{name}</Paragraph>
                  <Paragraph tone="secondary" size="body2" measure="none">{"Expires ".concat(expiry)}</Paragraph>
                </Stack>
                <Cluster gap="small">
                  {/* Updating the card happens on the provider's page, so Update is a link out. */}
                  <Button size="small" type="tertiary" state="enabled" label="Update" aria-label={"Update ".concat(name, ", opens in a new tab")} actionIcon="ExternalLink" href="https://acme.example/billing/payment-method" openInNewTab/>
                  {!planNeedsCard && (<Button size="small" type="tertiary" state="enabled" label="Remove" aria-label={"Remove ".concat(name)} onClickButton={function () { return setConfirming(true); }}/>)}
                </Cluster>
              </Cluster>
            </Surface>
            {planNeedsCard && <Paragraph tone="secondary" size="body2" measure="none">Pro needs a card on file. Downgrade to Free to remove it.</Paragraph>}
          </Stack>)}
      </SettingsSection>
      {/* One card is not a dense list, so the confirm is a small Modal. */}
      <Modal isOpen={confirming} size="small" title="Remove Card" onClose={handleClose} actions={<>
            <Button size="small" type="tertiary" state={removing ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose}/>
            <Button size="small" type="primary" color="danger" state="enabled" label="Remove" loading={removing} onClickButton={handleRemove}/>
          </>}>
        <Paragraph measure="none">{"This removes ".concat(name, " from Acme. Your plan and invoices are not changed.")}</Paragraph>
      </Modal>
    </Center>);
}
