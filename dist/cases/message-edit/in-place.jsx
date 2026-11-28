'use client';
import { useEffect, useRef, useState } from 'react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
var question = { from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'When does the launch email go out?' };
var mine = { from: me, at: new Date('2025-01-15T11:42:00Z') };
export default function MessageEditInPlace() {
    var _a = useState('Thursday at 9:00.'), text = _a[0], setText = _a[1];
    var _b = useState(false), edited = _b[0], setEdited = _b[1];
    // Opens with the message in edit mode, as if the person just chose Edit.
    var _c = useState(true), editing = _c[0], setEditing = _c[1];
    var _d = useState('Thursday at 9:00.'), draft = _d[0], setDraft = _d[1];
    var _e = useState(false), saving = _e[0], setSaving = _e[1];
    var timer = useRef();
    var field = useRef(null);
    var editButton = useRef(null);
    // On unmount it stops the request.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    // Set when the person presses Edit. The example opens in edit mode without it, so nothing takes focus on load.
    var pressedEdit = useRef(false);
    // When the person opens the field, focus it with the caret after the text. When it closes, the field
    // that had focus is gone, so focus goes to the row's Edit button.
    useEffect(function () {
        var _a;
        if (!editing) {
            (_a = editButton.current) === null || _a === void 0 ? void 0 : _a.focus();
            return;
        }
        if (!pressedEdit.current || !field.current)
            return;
        var end = field.current.value.length;
        field.current.focus();
        field.current.setSelectionRange(end, end);
    }, [editing]);
    // An empty or unchanged text has nothing to save.
    var canSave = draft.trim() !== '' && draft.trim() !== text;
    function startEditing() {
        pressedEdit.current = true;
        setDraft(text);
        setEditing(true);
    }
    function cancel() {
        if (saving)
            return;
        setEditing(false);
    }
    function save() {
        if (saving || !canSave)
            return;
        setSaving(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setSaving(false);
            setText(draft.trim());
            setEdited(true);
            setEditing(false);
        }, 1200);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message aria-label={question.from} avatar={<UserImage userHandle={question.from} decorative/>} name={question.from} meta={<TimeStamp createdAt={question.at} dateFormat="absolute" data="time"/>}>
            <Paragraph measure="none">{question.text}</Paragraph>
          </Message>
          <Message aria-label={mine.from} avatar={<UserImage userHandle={mine.from} decorative/>} name={mine.from} meta={<>
                <TimeStamp createdAt={mine.at} dateFormat="absolute" data="time"/>
                {edited && <Paragraph size="caption" tone="secondary" measure="none">(edited)</Paragraph>}
              </>} actions={editing ? undefined : (<Tooltip title="Edit">
                  <IconButton ref={editButton} color="iconOnly" state="enabled" size="small" iconName="Pencil" ariaLabel="Edit your message" onClick={startEditing}/>
                </Tooltip>)}>
            {editing ? (
        // The body becomes a Composer in place. Enter saves and Escape cancels.
        <Composer ref={field} id="message-edit-text" aria-label="Edit message" value={draft} onChange={setDraft} onSubmit={save} canSubmit={canSave} disabled={saving} onKeyDown={function (e) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    cancel();
                }
            }} actions={<Cluster gap="small">
                    <Button size="small" type="tertiary" state={saving ? 'disabled' : 'enabled'} label="Cancel" onClickButton={cancel}/>
                    <Button size="small" type="primary" state={canSave ? 'enabled' : 'disabled'} label="Save" loading={saving} onClickButton={save}/>
                  </Cluster>}/>) : (<Paragraph measure="none">{text}</Paragraph>)}
          </Message>
        </Stack>
      </Stack>
    </Center>);
}
