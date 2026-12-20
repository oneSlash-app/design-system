'use client';
import { useEffect, useRef, useState } from 'react';
import { Copy, Ellipsis, Link as LinkIcon, Trash2 } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Modal from '../../components/modal';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import { Center, Cluster, Stack } from '../../components/layout';

const otherReports = ['Budget review', 'Hiring plan', 'Roadmap'];

export default function OverflowMenuInAHeader() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  const moreButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  // The clipboard answers later; by then the example may be gone.
  const mounted = useRef(true);

  // On unmount it stops the request and closes every toast it opened.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
      toastIds.current.forEach((id) => dismissToast(id));
      toastIds.current = [];
    };
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  function toggle(anchorEl: HTMLElement) {
    setAnchor(anchorEl);
    setOpen((o) => !o);
  }

  // Every item closes the menu, and Escape and a click outside do too. The Popover gives focus back to More.
  function duplicate() {
    setOpen(false);
    toastIds.current.push(toast({ type: 'success', message: 'Q3 report duplicated.' }));
  }

  // The menu is gone, so the result shows in a toast. A clipboard that is missing or refuses says to copy by hand.
  function copyLink() {
    setOpen(false);
    const link = 'https://example.com/reports/q3';
    const failed = () => {
      if (!mounted.current) return;
      toastIds.current.push(toast({ type: 'error', message: `Copying is blocked here. Select the link and copy it: ${link}` }));
    };
    if (!navigator.clipboard) return failed();
    navigator.clipboard.writeText(link).then(() => {
      if (!mounted.current) return;
      toastIds.current.push(toast({ type: 'success', message: 'Link copied.' }));
    }, failed);
  }

  function askToDelete() {
    setOpen(false);
    setConfirming(true);
  }

  // The Modal opens while the menu fades, so it cannot take focus back from the menu item: 'Cancel' sends it to More.
  function keepReport() {
    if (deleting) return;
    setConfirming(false);
    focusNext.current = () => moreButton.current?.focus();
  }

  function confirmDelete() {
    if (deleting) return;
    setDeleting(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setDeleting(false);
      setConfirming(false);
      setDeleted(true);
      toastIds.current.push(toast({ type: 'success', message: 'Q3 report deleted.' }));
    }, 1200);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      {deleted ? (
        // A real app goes back to the list of reports here.
        <Stack gap="large">
          <Heading level={1} size="h5">Reports</Heading>
          <Surface padding="large">
            <List items={otherReports} size="body1" />
          </Surface>
        </Stack>
      ) : (
        <Stack gap="medium">
          <Cluster justify="between">
            <Heading level={1} size="h5">Q3 report</Heading>
            <Tooltip title="More">
              <IconButton
                ref={moreButton}
                color="iconOnly"
                state={open ? 'selected' : 'enabled'}
                size="small"
                icon={Ellipsis}
                ariaLabel="More actions for Q3 report"
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={(e: { currentTarget: HTMLElement }) => toggle(e.currentTarget)}
              />
            </Tooltip>
          </Cluster>
          <Paragraph tone="secondary" size="body2" measure="none">12 tasks. Updated 2 days ago by Dana Lee.</Paragraph>
        </Stack>
      )}
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label="Actions for Q3 report" width={200}>
          <MenuItem size="small" icon={Copy} label="Duplicate" onClick={duplicate} />
          <MenuItem size="small" icon={LinkIcon} label="Copy Link" onClick={copyLink} />
          <Line />
          {/* Delete is last, and danger. */}
          <MenuItem size="small" color="danger" icon={Trash2} label="Delete" onClick={askToDelete} />
        </Menu>
      </Popover>
      {/* The page is not a row in a list, so the confirm is a small Modal, as the case 'Delete confirm' says. */}
      <Modal
        isOpen={confirming}
        size="small"
        title="Delete Report"
        onClose={keepReport}
        actions={
          <>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={keepReport} />
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={confirmDelete} />
          </>
        }
      >
        <Paragraph measure="none">This deletes &apos;Q3 report&apos; and its 12 tasks.</Paragraph>
      </Modal>
    </Center>
  );
}
