'use client';
import { useEffect, useRef, useState } from 'react';
import { Pencil } from 'lucide-react';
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
const me = 'Dana Lee';

const question = { from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'When does the launch email go out?' };
const mine = { from: me, at: new Date('2025-01-15T11:42:00Z') };

export default function MessageEditInPlace() {
  const [text, setText] = useState('Thursday at 9:00.');
  const [edited, setEdited] = useState(false);
  // Opens with the message in edit mode, as if the person just chose Edit.
  const [editing, setEditing] = useState(true);
  const [draft, setDraft] = useState('Thursday at 9:00.');
  const [saving, setSaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const field = useRef<HTMLTextAreaElement>(null);
  const editButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);

  // On unmount it stops the request.
  useEffect(() => () => clearTimeout(timer.current), []);

  // Set when the person presses Edit. The example opens in edit mode without it, so nothing takes focus on load.
  const pressedEdit = useRef(false);

  // When the person opens the field, focus it with the caret after the text. When it closes, the field
  // that had focus is gone, so focus goes to the row's Edit button.
  useEffect(() => {
    if (!editing) {
      editButton.current?.focus();
      return;
    }
    if (!pressedEdit.current || !field.current) return;
    const end = field.current.value.length;
    field.current.focus();
    field.current.setSelectionRange(end, end);
  }, [editing]);

  // An empty or unchanged text has nothing to save.
  const canSave = draft.trim() !== '' && draft.trim() !== text;

  function startEditing() {
    pressedEdit.current = true;
    setDraft(text);
    setEditing(true);
  }

  function cancel() {
    if (saving) return;
    setEditing(false);
  }

  function save() {
    if (saving || !canSave) return;
    setSaving(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setSaving(false);
      setText(draft.trim());
      setEdited(true);
      setEditing(false);
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label={question.from}
            avatar={<UserImage userHandle={question.from} decorative />}
            name={question.from}
            meta={<TimeStamp createdAt={question.at} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">{question.text}</Paragraph>
          </Message>
          <Message
            aria-label={mine.from}
            avatar={<UserImage userHandle={mine.from} decorative />}
            name={mine.from}
            meta={
              <>
                <TimeStamp createdAt={mine.at} dateFormat="absolute" data="time" />
                {edited && <Paragraph size="caption" tone="secondary" measure="none">(edited)</Paragraph>}
              </>
            }
            actions={
              editing ? undefined : (
                <Tooltip title="Edit">
                  <IconButton ref={editButton} color="iconOnly" state="enabled" size="small" icon={Pencil} ariaLabel="Edit your message" onClick={startEditing} />
                </Tooltip>
              )
            }
          >
            {editing ? (
              // The body becomes a Composer in place. Enter saves and Escape cancels.
              <Composer
                ref={field}
                id="message-edit-text"
                aria-label="Edit message"
                value={draft}
                onChange={setDraft}
                onSubmit={save}
                canSubmit={canSave}
                disabled={saving}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    cancel();
                  }
                }}
                actions={
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state={saving ? 'disabled' : 'enabled'} label="Cancel" onClickButton={cancel} />
                    <Button size="small" type="primary" state={canSave ? 'enabled' : 'disabled'} label="Save" loading={saving} onClickButton={save} />
                  </Cluster>
                }
              />
            ) : (
              <Paragraph measure="none">{text}</Paragraph>
            )}
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
