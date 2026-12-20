'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import PageShell from '../../components/pageShell';
import TitleBar from '../../components/titleBar';
import Heading from '../../components/heading';
import Button from '../../components/button';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Paragraph from '../../components/paragraph';
import { Stack } from '../../components/layout';

const taskTitle = 'Move the sign-up form above the pricing table on the home page';

export default function PageHeaderSubPage() {
  // The task is a page one step down from the project's page.
  const [view, setView] = useState<'task' | 'project'>('task');
  const [done, setDone] = useState(false);

  if (view === 'project') {
    return (
      <PageShell>
        <Stack gap="large">
          <Heading level={1} size="h5">Website</Heading>
          <Navigation aria-label="Tasks">
            <MenuItem
              size="medium"
              label={taskTitle}
              secondLabel={done ? 'Done' : 'Open'}
              iconRight={ChevronRight}
              href="/website/tasks/sign-up-form"
              onClick={(event: { preventDefault: () => void }) => {
                // A real app lets the link go to the task's page. The example keeps the choice in state.
                event.preventDefault();
                setView('task');
              }}
            />
          </Navigation>
        </Stack>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <Stack gap="large">
        {/* Back names the page it goes to. Below md it takes its own line above the title, and a long title wraps. */}
        <TitleBar
          title={taskTitle}
          back={<Button size="small" type="tertiary" state="enabled" decoIcon={ChevronLeft} label="Back to Website" onClickButton={() => setView('project')} />}
          actions={<Button size="medium" type="primary" state={done ? 'disabled' : 'enabled'} label="Mark Done" onClickButton={() => setDone(true)} />}
        />
        <Paragraph tone="secondary" size="body2" measure="none">{done ? 'Done. Marked by Dana Lee.' : 'Assigned to Ben Carter. Due on Friday.'}</Paragraph>
      </Stack>
    </PageShell>
  );
}
