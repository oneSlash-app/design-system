# Message edit

A person changes the text of a message they sent.

**Not built yet:** Scindo on the web saves and cancels with two icon buttons, a check and a cross, under the field. Scindo's Apple app shows 'Saving...' on its Save button while it saves.

## Do

- Replace the row's body with a `Composer` that holds the text, and focus it with the caret after the text.
- Put 'Cancel' and 'Save' in the Composer's `actions`: `<Button type="tertiary" size="small">`, then `<Button type="primary" size="small">`.
- Save on Enter, and cancel on Escape. Take Escape in `onKeyDown` with `preventDefault()` and `stopPropagation()`.
- Pass `canSubmit` so an empty or unchanged text cannot be saved, and keep 'Save' `state="disabled"` until then.
- Show 'Save' as `loading` while the request runs, keep its label, and disable the field and 'Cancel'.
- Show the new text in the row once it is saved, with '(edited)' after the time.
- Show '(edited)' on a compact row, which has no time line, as a caption in the row's `footer`.
- Move focus to the row's Edit or More button after Save or Cancel, since the field that had it is gone.
- Keep the field, its text, 'Cancel' and 'Save' when the save fails. Show an inline error Alert above the field, as the rule 'A form error shows next to the problem' says.
- Offer Edit only on the person's own messages.

## Don't

- Do not open a Modal to edit a message. The text is on screen, so it becomes the field.
- Do not show a toast after an edit. The new text shows where the old one was.
- Do not change 'Save' to 'Saving…' while it runs.
- Do not let Escape in the field close a Modal or a panel around the thread.

## Example: Edit in place

Uses: `Button`, `Center`, `Cluster`, `Composer`, `Heading`, `IconButton`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `Tooltip`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
                  <IconButton ref={editButton} color="iconOnly" state="enabled" size="small" iconName="Pencil" ariaLabel="Edit your message" onClick={startEditing} />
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
```

## Native

On Apple the text becomes a field in the row, with 'Cancel' and 'Save', and the row shows '(edited)' after.

Seen in: Scindo.
