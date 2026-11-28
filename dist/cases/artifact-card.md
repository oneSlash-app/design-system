# Document card

The agent made a document for the person, such as a plan or a report.

**Not built yet:** Scindo's card shows the kind, the title and 'Open' on one line, with no icon and no length. Its reply is not short: it is cut to its first lines.

## Do

- Keep the reply to one sentence on what the agent made. Then put the card in the reply's `footer`.
- Show the document as a `SourceCard`: an icon for its kind, its title, its kind and length in `meta` ('Document · 4 pages'), and `action="Open"`.
- Open the document from the card with `onClick`, in a pane beside the thread.
- Move focus into the pane when it opens.
- Give the pane a Close control, and move focus back to the card when the pane closes.
- Bring the open pane forward when the person presses the card again, instead of opening a second one.
- Mark the agent's row as the rule 'An agent says what it is' says.
- Give the list that holds the rows `role="log"`.

## Don't

- Do not paste the document into the thread.
- Do not repeat or list what the document says in the reply.
- Do not show the document's card on a person's message.

## Example: In the thread

Uses: `Center`, `Grid`, `Heading`, `Message`, `Paragraph`, `SourceCard`, `Stack`, `Tag`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { Bot, FileText } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import SourceCard from 'oneslash-design-system/components/sourceCard';
import { Center, Grid, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you write up the launch plan as a document?' };
const repliedAt = new Date('2025-01-15T11:41:00Z');
// One sentence on what the agent made. The document itself stays out of the thread.
const reply = 'I wrote the launch plan for March 3 as a document.';

const doc = { title: 'Launch plan for March 3', meta: 'Document · 4 pages' };

// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(at: Date) {
  return (
    <>
      <Tag variant="contained" size="small" label="Agent" />
      <TimeStamp createdAt={at} dateFormat="absolute" data="time" />
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>
  );
}

// A real app opens the document in a pane beside the thread and moves focus into it.
// ODS has no side pane part yet, so this example shows the card only.
function openDocument() {}

export default function ArtifactCardCard() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label={request.from}
            avatar={<UserImage userHandle={request.from} decorative />}
            name={request.from}
            meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={agentMeta(repliedAt)}
            footer={
              <Grid columns={2} gap="medium">
                <SourceCard icon={FileText} title={doc.title} meta={doc.meta} action="Open" onClick={openDocument} />
              </Grid>
            }
          >
            <Paragraph measure="none">{reply}</Paragraph>
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Native

On Mac the card opens the document in the canvas beside the thread. On iPhone it opens the document in a read-only sheet.

Seen in: Scindo.
