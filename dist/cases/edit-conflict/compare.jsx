'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Textarea from '../../components/textarea';
import Alert from '../../components/alert';
import Button from '../../components/button';
import Diff, { diffLines } from '../../components/diff';
import Modal from '../../components/modal';
import Surface from '../../components/surface';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server. Ben Carter saved his version at 2:40 PM, while Dana Lee was typing hers.
var other = 'Ben Carter';
var theirs = [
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
var mine = [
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
    var _a = useState(true), conflict = _a[0], setConflict = _a[1];
    // The person's text stays in the field until they choose.
    var _b = useState(mine), text = _b[0], setText = _b[1];
    // What the server holds. Save is for a text that differs from it.
    var _c = useState(theirs), savedText = _c[0], setSavedText = _c[1];
    // The person's text, kept after 'Discard Mine' so that 'Undo' can put it back.
    var _d = useState(null), setAside = _d[0], setSetAside = _d[1];
    var _e = useState(false), confirming = _e[0], setConfirming = _e[1];
    var _f = useState(false), saving = _f[0], setSaving = _f[1];
    var _g = useState(false), saved = _g[0], setSaved = _g[1];
    var request = useRef();
    var savedTimer = useRef();
    var saveButton = useRef(null);
    var discardButton = useRef(null);
    var undoButton = useRef(null);
    // A focus move that waits for the next render, when its target is on the page.
    var focusNext = useRef();
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // Stops the timers if the example goes away.
    useEffect(function () { return function () {
        clearTimeout(request.current);
        clearTimeout(savedTimer.current);
    }; }, []);
    // An edit does not end the line with 'Undo': the person's text is kept until they save or leave.
    // A real app also keeps the draft on the device as the person types, so a reload does not lose it.
    function change(value) {
        setText(value);
        setSaved(false);
    }
    // Stands in for the request to the server. A real app sends the version the text was based on, and the
    // server refuses the save when someone else has saved since.
    function send(after) {
        setSaving(true);
        request.current = setTimeout(function () {
            setSaving(false);
            setSavedText(text);
            setSetAside(null);
            setSaved(true);
            savedTimer.current = setTimeout(function () { return setSaved(false); }, 2000);
            after();
        }, 900);
    }
    function save() {
        if (saving || conflict || text === savedText)
            return;
        send(function () { });
    }
    // Escape, a click outside and Cancel all close the confirm, except while the save runs.
    function closeConfirm() {
        if (saving)
            return;
        setConfirming(false);
    }
    // The one press that replaces someone else's changes, and it is confirmed. When it works the conflict is over:
    // the Modal closes, and the Button that opened it is gone, so `returnFocus` sends focus to Save.
    function saveMine() {
        if (saving)
            return;
        send(function () {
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
        focusNext.current = function () { var _a; return (_a = undoButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // The person's text is back in the field, in place of anything typed since, and the conflict is open again.
    // Focus goes back to the Button that was pressed.
    function undo() {
        if (setAside === null)
            return;
        setText(setAside);
        setSetAside(null);
        setConflict(true);
        focusNext.current = function () { var _a; return (_a = discardButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    var canSave = !conflict && (saving || text !== savedText);
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        <Textarea id="edit-conflict-compare-plan" label="Plan" maxRows={12} value={text} onChange={function (e) { return change(e.target.value); }}/>
        {conflict && (<Stack gap="medium">
            {/* Who changed it, when, and that nothing was saved. It stays until the person chooses: no close button and no timer. */}
            <Alert id="edit-conflict-compare-alert" type="error" variant="inline" autoDismiss={false} message={"".concat(other, " changed this plan at 2:40 PM. Your changes are not saved.")}/>
            <Paragraph size="body2" tone="secondary" measure="none">
              Lines marked - are in {other}&apos;s version and not in yours. Saving yours removes them. Lines marked + are only in yours.
            </Paragraph>
            {/* Their version against the text in the field, line by line. It follows the field as the person types. */}
            <Diff id="edit-conflict-compare" label={"".concat(other, "'s version against yours")} lines={diffLines(theirs, text)} wrap emptyText="Your text is the same as their version."/>
            <Cluster gap="small">
              <Button size="small" type="secondary" state="enabled" label="Save Mine Over Theirs" onClickButton={function () { return setConfirming(true); }}/>
              <Button ref={discardButton} size="small" type="secondary" state="enabled" label="Discard Mine" onClickButton={discardMine}/>
            </Cluster>
          </Stack>)}
        {/* The line stays until the person saves or leaves, through any typing. It has no timer, and it says what 'Undo' costs. */}
        {setAside !== null && (<Surface tone="panel" padding="small" align="start">
            <Cluster justify="between">
              <Stack gap="small">
                <Paragraph size="body2" measure="none">Your text was replaced with {other}&apos;s version.</Paragraph>
                <Paragraph size="caption" tone="secondary" measure="none">Undo puts your text back and replaces what is in the field.</Paragraph>
              </Stack>
              <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label="Undo discarding your text" onClickButton={undo}/>
            </Cluster>
          </Surface>)}
        <Cluster>
          {/* While the conflict is open there is nothing to save, and the Alert says why. It keeps focus all the same. */}
          <Button ref={saveButton} size="small" type="primary" state={canSave ? 'enabled' : 'disabled'} focusableWhenDisabled label={saved ? 'Saved' : 'Save'} loading={saving && !confirming} aria-describedby={conflict ? 'edit-conflict-compare-alert' : undefined} onClickButton={save}/>
        </Cluster>
      </Stack>
      <Modal isOpen={confirming} size="small" title="Save Mine Over Theirs" onClose={closeConfirm} returnFocus={function () { return saveButton.current; }} actions={<>
            <Button size="small" type="tertiary" state={saving ? 'disabled' : 'enabled'} label="Cancel" onClickButton={closeConfirm}/>
            <Button size="small" type="primary" state="enabled" label="Save" loading={saving} onClickButton={saveMine}/>
          </>}>
        <Paragraph measure="none">This replaces the changes {other} made at 2:40 PM with your text.</Paragraph>
        {/* Their version is kept, and the body says so. That is why 'Save' is not a danger Button here. */}
        <Paragraph tone="secondary" size="body2" measure="none">{other}&apos;s version stays in the plan&apos;s history.</Paragraph>
      </Modal>
    </Center>);
}
