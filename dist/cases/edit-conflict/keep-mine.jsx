'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Textarea from '../../components/textarea';
import Alert from '../../components/alert';
import Button from '../../components/button';
import Surface from '../../components/surface';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server. Ben Carter saved his version at 2:40 PM, while Dana Lee was typing hers.
var other = 'Ben Carter';
var theirs = 'Ship the new billing page to ten customers by Nov 30, 2026, then to everyone.';
var mine = 'Ship the new billing page to every customer by Dec 4, 2026.';
export default function EditConflictKeepMine() {
    // Opens on the conflict, as if the person just pressed Save and the server refused it.
    var _a = useState(true), conflict = _a[0], setConflict = _a[1];
    // The person's text stays in the field until they choose.
    var _b = useState(mine), text = _b[0], setText = _b[1];
    // What the server holds. Save is for a text that differs from it.
    var _c = useState(theirs), savedText = _c[0], setSavedText = _c[1];
    // The person's text, kept after 'Load Their Version' so that 'Undo' can put it back.
    var _d = useState(null), setAside = _d[0], setSetAside = _d[1];
    var _e = useState(false), copied = _e[0], setCopied = _e[1];
    var _f = useState(false), copyBlocked = _f[0], setCopyBlocked = _f[1];
    var _g = useState(false), saving = _g[0], setSaving = _g[1];
    var _h = useState(false), saved = _h[0], setSaved = _h[1];
    var request = useRef();
    var copyTimer = useRef();
    var savedTimer = useRef();
    // The clipboard answers later; by then the example may be gone.
    var mounted = useRef(true);
    var loadButton = useRef(null);
    var undoButton = useRef(null);
    // A focus move that waits for the next render, when its target is on the page.
    var focusNext = useRef();
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // Stops the timers if the example goes away.
    useEffect(function () {
        mounted.current = true;
        return function () {
            mounted.current = false;
            clearTimeout(request.current);
            clearTimeout(copyTimer.current);
            clearTimeout(savedTimer.current);
        };
    }, []);
    // An edit does not end the line with 'Undo': the person's text is kept until they save or leave.
    // A real app also keeps the draft on the device as the person types, so a reload does not lose it.
    function change(value) {
        setText(value);
        setSaved(false);
    }
    // Reads 'Copied' only when the text reached the clipboard. When the browser has no clipboard or refuses,
    // a line says to copy by hand, and the label stays as it is.
    function copy() {
        clearTimeout(copyTimer.current);
        setCopied(false);
        var blocked = function () {
            if (mounted.current)
                setCopyBlocked(true);
        };
        if (!navigator.clipboard)
            return blocked();
        navigator.clipboard.writeText(text).then(function () {
            if (!mounted.current)
                return;
            setCopyBlocked(false);
            setCopied(true);
            copyTimer.current = setTimeout(function () { return setCopied(false); }, 2000);
        }, blocked);
    }
    // No confirm: the person's text is kept, so the press can be undone. The pressed Button is gone, so focus goes to 'Undo'.
    function loadTheirs() {
        setSetAside(text);
        setText(theirs);
        setSavedText(theirs);
        setConflict(false);
        setCopyBlocked(false);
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
        focusNext.current = function () { var _a; return (_a = loadButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function save() {
        if (saving || conflict || text === savedText)
            return;
        setSaving(true);
        // Stands in for the request to the server. A real app sends the version the text was based on, and the
        // server refuses the save when someone else has saved since.
        request.current = setTimeout(function () {
            setSaving(false);
            setSavedText(text);
            setSetAside(null);
            setSaved(true);
            savedTimer.current = setTimeout(function () { return setSaved(false); }, 2000);
        }, 900);
    }
    var canSave = !conflict && (saving || text !== savedText);
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        <Textarea id="edit-conflict-keep-mine-goal" label="Goal" value={text} onChange={function (e) { return change(e.target.value); }}/>
        {conflict && (<Stack gap="small">
            {/* Who changed it, when, and that nothing was saved. It stays until the person chooses: no close button and no timer. */}
            <Alert id="edit-conflict-keep-mine-alert" type="error" variant="inline" autoDismiss={false} message={"".concat(other, " changed this plan at 2:40 PM. Your changes are not saved.")}/>
            <Cluster gap="small">
              {/* Only success changes a label: 'Copied' for 2 seconds. */}
              <Button size="small" type="secondary" state="enabled" label={copied ? 'Copied' : 'Copy My Text'} onClickButton={copy}/>
              <Button ref={loadButton} size="small" type="secondary" state="enabled" label="Load Their Version" onClickButton={loadTheirs}/>
            </Cluster>
            {copyBlocked && (<Paragraph id="edit-conflict-keep-mine-copy-blocked" role="status" size="body2" tone="secondary" measure="none">
                Copying is blocked here. Select your text in the field and copy it.
              </Paragraph>)}
          </Stack>)}
        {/* The line stays until the person saves or leaves, through any typing. It has no timer, and it says what 'Undo' costs. */}
        {setAside !== null && (<Surface tone="panel" padding="small" align="start">
            <Cluster justify="between">
              <Stack gap="small">
                <Paragraph size="body2" measure="none">Your text was replaced with {other}&apos;s version.</Paragraph>
                <Paragraph size="caption" tone="secondary" measure="none">Undo puts your text back and replaces what is in the field.</Paragraph>
              </Stack>
              <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label={"Undo loading ".concat(other, "'s version")} onClickButton={undo}/>
            </Cluster>
          </Surface>)}
        <Cluster>
          {/* While the conflict is open there is nothing to save, and the Alert says why. It keeps focus all the same. */}
          <Button size="small" type="primary" state={canSave ? 'enabled' : 'disabled'} focusableWhenDisabled label={saved ? 'Saved' : 'Save'} loading={saving} aria-describedby={conflict ? 'edit-conflict-keep-mine-alert' : undefined} onClickButton={save}/>
        </Cluster>
      </Stack>
    </Center>);
}
