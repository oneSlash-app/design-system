'use client';
import { useState } from 'react';
import { Archive, Copy, Ellipsis, Filter, Pencil, Plus, Search } from 'lucide-react';
import PageShell from '../../components/pageShell';
import TitleBar from '../../components/titleBar';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import Paragraph from '../../components/paragraph';
import { Stack } from '../../components/layout';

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
