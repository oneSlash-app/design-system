# Page header with actions

A page names itself at the top and offers what the person can do with it.

For: an app

## Do

- Follow the rule 'On a phone, a sidebar opens as a drawer and a list opens its detail'.
- Use `TitleBar` with the page's name as the level 1 heading. Inside `AppShell` the top bar names the place on a phone. When the page is the place, the two are the same.
- Give the page one primary Button, first in `actions`.
- Put icon buttons after it, each in a `Tooltip` and named for what they act on: 'Search Home page'.
- Put a More menu last, as the case 'More menu' says: an `IconButton` with `iconName="Ellipsis"`, `aria-haspopup="menu"` and a name such as 'More actions for Home page'.
- Pass `phoneActions` with the primary Button and More. Below `md` they replace `actions`.
- Fold the icon buttons you leave out into the More menu, in the same order, so every action is still there. Put them first, before a `Line`. Keep a frequent action, such as Search, as an icon button in `phoneActions`.
- Pass `back` on a sub-page, a tertiary Button named for the page it goes to: 'Back to Website'. Below `md` it takes its own line.
- Let a long title wrap. Never cut it short.

## Don't

- Do not add a breadcrumb to an app page. Back goes one step up. A docs or help page three levels deep follows the case 'Breadcrumb'.
- Do not show two primary Buttons.
- Do not name an icon button only by its icon, or More only by the word.
- Do not leave an action out on a phone without a way to reach it.
- Do not name the Back Button 'Back'. Name the page.

## Option: The page's own actions

Use when: The page is a place of its own, and the person can add to it, search it or change it.

Uses: `Button`, `IconButton`, `Line`, `Menu`, `MenuItem`, `PageShell`, `Paragraph`, `Popover`, `Stack`, `TitleBar`, `Tooltip`

```tsx
'use client';
import { useState } from 'react';
import { Archive, Copy, Ellipsis, Filter, Pencil, Plus, Search } from 'lucide-react';
import PageShell from 'oneslash-design-system/components/pageShell';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Stack } from 'oneslash-design-system/components/layout';

export default function PageHeaderActions() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  // Which More button opened the menu: on a phone the menu also holds Search and Filter.
  const [from, setFrom] = useState<'wide' | 'phone'>('wide');
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState('');

  function openMore(kind: 'wide' | 'phone', el: HTMLElement) {
    setFrom(kind);
    setAnchor(el);
    setOpen((o) => !o);
  }

  // Every item closes the menu. Its Popover gives focus back to the More button.
  function choose(label: string) {
    setOpen(false);
    setChosen(label);
  }

  const newTask = <Button size="medium" type="primary" state="enabled" label="New Task" decoIcon={Plus} onClickButton={() => setChosen('New Task')} />;

  const more = (kind: 'wide' | 'phone') => (
    <Tooltip title="More">
      <IconButton
        color="iconOnly"
        state={open && from === kind ? 'selected' : 'enabled'}
        size="medium"
        icon={Ellipsis}
        ariaLabel="More actions for Home page"
        aria-haspopup="menu"
        aria-expanded={open && from === kind}
        onClick={(e: { currentTarget: HTMLElement }) => openMore(kind, e.currentTarget)}
      />
    </Tooltip>
  );

  return (
    <PageShell>
      <Stack gap="large">
        {/* The title is the page's level 1 heading. One primary Button, then icon buttons, then More last. Below md only the primary and More stay. */}
        <TitleBar
          title="Home page"
          actions={
            <>
              {newTask}
              <Tooltip title="Search">
                <IconButton color="iconOnly" state="enabled" size="medium" icon={Search} ariaLabel="Search Home page" onClick={() => setChosen('Search')} />
              </Tooltip>
              <Tooltip title="Filter">
                <IconButton color="iconOnly" state="enabled" size="medium" icon={Filter} ariaLabel="Filter Home page" onClick={() => setChosen('Filter')} />
              </Tooltip>
              {more('wide')}
            </>
          }
          phoneActions={
            <>
              {newTask}
              {more('phone')}
            </>
          }
        />
        <Paragraph tone="secondary" size="body2" measure="none">{chosen ? `You chose ${chosen}.` : '12 tasks are open. Updated 2 days ago by Dana Lee.'}</Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label="Actions for Home page" width={200}>
          {from === 'phone' && (
            <>
              <MenuItem size="small" icon={Search} label="Search" onClick={() => choose('Search')} />
              <MenuItem size="small" icon={Filter} label="Filter" onClick={() => choose('Filter')} />
              <Line />
            </>
          )}
          <MenuItem size="small" icon={Pencil} label="Rename" onClick={() => choose('Rename')} />
          <MenuItem size="small" icon={Copy} label="Duplicate" onClick={() => choose('Duplicate')} />
          <MenuItem size="small" icon={Archive} label="Archive" onClick={() => choose('Archive')} />
        </Menu>
      </Popover>
    </PageShell>
  );
}
```

## Option: A page one step down, with Back

Use when: The page opens from another page, such as a task from its project.

Uses: `Button`, `Heading`, `MenuItem`, `Navigation`, `PageShell`, `Paragraph`, `Stack`, `TitleBar`

```tsx
'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import PageShell from 'oneslash-design-system/components/pageShell';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Heading from 'oneslash-design-system/components/heading';
import Button from 'oneslash-design-system/components/button';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple use a navigation title with `.toolbar` items: the primary action as a `ToolbarItem`, the rest in a `Menu`. The system back button names the page before it. On Android use a top app bar with an overflow menu.
