'use client';
import { useEffect, useRef, useState } from 'react';
import { Archive } from 'lucide-react';
import Button from '../../components/button';
import ItemList from '../../components/itemList';
import PageShell from '../../components/pageShell';
import Paragraph from '../../components/paragraph';
import Surface from '../../components/surface';
import TitleBar from '../../components/titleBar';
import { Cluster, Stack } from '../../components/layout';

const firstTasks = [
  { id: 'budget', label: 'Budget review', secondLabel: 'Dana Lee' },
  { id: 'hiring', label: 'Hiring plan', secondLabel: 'Ben Carter' },
  { id: 'launch', label: 'Launch checklist', secondLabel: 'Omar Reyes' },
  { id: 'critique', label: 'Design critique', secondLabel: 'Dana Lee' },
];

export default function ArchivedItemAway() {
  // A real app reads the tasks from the server and saves each change.
  const [archived, setArchived] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | undefined>();
  const [undoable, setUndoable] = useState<string | null>(null);
  const archivedButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const undoButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const tasks = firstTasks.filter((t) => !archived.includes(t.id));
  const last = firstTasks.find((t) => t.id === undoable);

  // The row is gone, so focus goes to 'Undo'.
  useEffect(() => {
    if (undoable) undoButton.current?.focus();
  }, [undoable]);

  function archive(id: string) {
    setArchived((ids) => [...ids, id]);
    setUndoable(id);
  }

  function undo() {
    setArchived((ids) => ids.filter((id) => id !== undoable));
    setUndoable(null);
    // 'Undo' goes away with its line, so focus goes to the Button above it first.
    archivedButton.current?.focus();
  }

  return (
    <PageShell>
      <Stack gap="large">
        {/* Opens the list of archived tasks */}
        <TitleBar title="Tasks" actions={<Button ref={archivedButton} size="medium" type="secondary" state="enabled" label="Archived" href="#archived" />} />
        {/* The line stays until the next action, with no timer. */}
        {last && (
          <Surface tone="panel" padding="small" align="start">
            <Cluster justify="between">
              <Paragraph size="body2" measure="none">{last.label} archived.</Paragraph>
              <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label={`Undo archiving ${last.label}`} onClickButton={undo} />
            </Cluster>
          </Surface>
        )}
        {tasks.length > 0 ? (
          // Each row gets a small Archive button. On a phone a swipe of the row to either side does the same.
          <ItemList id="tasks" aria-label="Tasks" items={tasks} selectedId={openId} onSelect={setOpenId} rowAction={{ label: 'Archive', icon: Archive, onAction: archive }} />
        ) : (
          <Paragraph tone="secondary">No tasks left.</Paragraph>
        )}
      </Stack>
    </PageShell>
  );
}
