'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import TitleBar from '../../components/titleBar';
import Heading from '../../components/heading';
import Button from '../../components/button';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Paragraph from '../../components/paragraph';
import { Stack } from '../../components/layout';
var taskTitle = 'Move the sign-up form above the pricing table on the home page';
export default function PageHeaderSubPage() {
    // The task is a page one step down from the project's page.
    var _a = useState('task'), view = _a[0], setView = _a[1];
    var _b = useState(false), done = _b[0], setDone = _b[1];
    if (view === 'project') {
        return (<PageShell>
        <Stack gap="large">
          <Heading level={1} size="h5">Website</Heading>
          <Navigation aria-label="Tasks">
            <MenuItem size="medium" label={taskTitle} secondLabel={done ? 'Done' : 'Open'} iconRight="ChevronRight" href="/website/tasks/sign-up-form" onClick={function (event) {
                // A real app lets the link go to the task's page. The example keeps the choice in state.
                event.preventDefault();
                setView('task');
            }}/>
          </Navigation>
        </Stack>
      </PageShell>);
    }
    return (<PageShell>
      <Stack gap="large">
        {/* Back names the page it goes to. Below md it takes its own line above the title, and a long title wraps. */}
        <TitleBar title={taskTitle} back={<Button size="small" type="tertiary" state="enabled" decoIcon="ChevronLeft" label="Back to Website" onClickButton={function () { return setView('project'); }}/>} actions={<Button size="medium" type="primary" state={done ? 'disabled' : 'enabled'} label="Mark Done" onClickButton={function () { return setDone(true); }}/>}/>
        <Paragraph tone="secondary" size="body2" measure="none">{done ? 'Done. Marked by Dana Lee.' : 'Assigned to Ben Carter. Due on Friday.'}</Paragraph>
      </Stack>
    </PageShell>);
}
