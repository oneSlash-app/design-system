'use client';
import { useRef, useState } from 'react';
import { Search } from 'lucide-react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import TextField from '../../components/textField';
import IconButton from '../../components/iconButton';
import Button from '../../components/button';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import List from '../../components/list';
import Surface from '../../components/surface';
import EmptyBox from '../../components/emptyBox';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app reads these from the server.
const invoices = ['Plumvale, March', 'Harbor Studio, March', 'Tindrel Labs, February', 'Plumridge Dental, February', 'Pine and Co, January'];

export default function CollapsibleSearchPopover() {
  // The filter belongs to the page, not to the Popover: it stays when the Popover closes.
  const [query, setQuery] = useState('plum');
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const words = query.trim();
  const on = words !== '';
  const found = invoices.filter((name) => name.toLowerCase().includes(words.toLowerCase()));

  function toggle(anchorEl: HTMLElement) {
    setAnchor(anchorEl);
    setOpen((o) => !o);
  }

  // Escape clears the search and closes. The field handles it before the Popover's own Escape, which only closes.
  // Enter closes and keeps the filter. A click outside and Tab close and keep it too.
  function keyDown(e: { key: string; preventDefault(): void }) {
    if (e.key === 'Escape') {
      e.preventDefault();
      setQuery('');
      setOpen(false);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      setOpen(false);
    }
  }

  // The field is closed, so 'Clear Search' clears the filter and focus goes to the search button.
  function clearSearch() {
    setQuery('');
    trigger.current?.focus();
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster gap="small">
          <Heading level={1} size="h5">Invoices</Heading>
          {/* A search that is on shows in a filled button and says what it is looking for. */}
          <Tooltip title={on ? `Search: ${words}` : 'Search'}>
            <IconButton
              ref={trigger}
              color={on ? 'secondary' : 'iconOnly'}
              state={open ? 'selected' : 'enabled'}
              size="small"
              icon={Search}
              ariaLabel={on ? `Search: ${words}` : 'Search'}
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={(e: { currentTarget: HTMLElement }) => toggle(e.currentTarget)}
            />
          </Tooltip>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">
          {on ? `${found.length} of ${invoices.length} invoices match "${words}".` : `All ${invoices.length} invoices.`}
        </Paragraph>
        {found.length > 0 ? (
          <Surface>
            <List items={found} size="body1" />
          </Surface>
        ) : (
          <Surface align="center" minHeight="short">
            <EmptyBox
              size="large"
              icon={Search}
              text={`No invoices match "${words}"`}
              secondText="Check the spelling, or search for fewer words."
              action={<Button size="medium" type="secondary" state="enabled" label="Clear Search" onClickButton={clearSearch} />}
            />
          </Surface>
        )}
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus aria-label="Search">
        {/* Menu gives the Popover its surface and a width. It holds a field here, not items. */}
        <Menu width={288}>
          <TextField
            id="collapsible-search-query"
            type="search"
            size="small"
            autoFocus
            aria-label="Search invoices"
            placeholder="Search invoices"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={keyDown}
          />
        </Menu>
      </Popover>
    </Center>
  );
}
