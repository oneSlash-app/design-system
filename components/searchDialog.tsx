'use client';
import React, { useEffect, useId, useRef, useState } from 'react';
import NextLink from 'next/link';
import { Search, SearchX } from 'lucide-react';
import Modal from './modal';
import TextField from './textField';
import Button from './button';
import EmptyBox from './emptyBox';
import Menu from './menu';
import IconSlot, { type IconComponent } from './iconSlot';
import { formatCount } from './formatNumber';
import { focusRing, stateTransition } from './sharedStyles';
import { comboboxKey, comboboxProps } from '../internal/combobox';
import { highlightParts } from '../internal/highlight';

export interface SearchResult {
  id: string;
  title: string;
  /** A line of the text around the match. The query's words are marked in it, as in the title. */
  excerpt?: string;
  /** Where it is, such as the workspace or the section. */
  secondLabel?: string;
  href: string;
  /** A Lucide icon name for the kind of thing it is. */
  iconName?: string;
  /** An icon component (only that icon is bundled) or an element. Wins over `iconName`. */
  icon?: IconComponent | React.ReactElement;
}

export interface SearchGroup {
  /** Names the group, such as 'Docs' or 'Tasks'. */
  label: string;
  items: SearchResult[];
}

interface SearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  /** The results for `query`. While `status` is 'loading', the last results stay on screen. */
  groups: SearchGroup[];
  /**
   * 'idle' before anything is typed, 'loading' while the caller fetches, 'done' with the results, 'error' when the
   * fetch failed. The caller drops a reply for an older query, so `groups` always answer the current `query`.
   */
  status: 'idle' | 'loading' | 'done' | 'error';
  /** Called by 'Try Again' after a failure. */
  onRetry?: () => void;
  /** Shown before anything is typed, at most 6, most recent first. */
  recent?: SearchResult[];
  /** Names the dialog and the field. Defaults to 'Search'. */
  'aria-label'?: string;
  placeholder?: string;
}

const SLOW_MS = 300;
const MAX_RECENT = 6;

function Marked({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlightParts(text, query).map((part, i) =>
        part.match ? (
          <mark key={i} className="rounded-inline bg-accent-main text-accent-contrast">{part.text}</mark>
        ) : (
          <React.Fragment key={i}>{part.text}</React.Fragment>
        ),
      )}
    </>
  );
}

/**
 * Site search in a Modal: the field first, then the results in groups. Focus stays in the field; the arrows move the
 * highlight, Enter follows the highlighted link, and Escape closes. One polite status says the count, 'Searching'
 * after 300 ms of waiting, that nothing matched, or that search failed. The caller fetches and passes the results.
 */
export default function SearchDialog({
  isOpen,
  onClose,
  query,
  onQueryChange,
  groups,
  status,
  onRetry,
  recent = [],
  'aria-label': ariaLabel = 'Search',
  placeholder = 'Search',
}: SearchDialogProps) {
  const uid = useId();
  const fieldId = `${uid}-field`;
  const listId = `${uid}-results`;
  const optionId = (i: number) => `${uid}-option-${i}`;
  const words = query.trim();
  const typed = words !== '';

  // The last results stay on screen while the next ones load
  const lastGroups = useRef(groups);
  if (status !== 'loading') lastGroups.current = groups;

  const shown: SearchGroup[] = !typed
    ? recent.length > 0
      ? [{ label: 'Recent', items: recent.slice(0, MAX_RECENT) }]
      : []
    : status === 'error'
      ? []
      : status === 'loading'
        ? lastGroups.current
        : groups;
  const options = shown.flatMap((g) => g.items);
  const listOpen = options.length > 0;

  const [active, setActive] = useState(0);
  const at = Math.min(active, Math.max(options.length - 1, 0));
  useEffect(() => setActive(0), [query]);

  // 'Searching' only once a reply takes longer than 300 ms, so a fast one does not flash it
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (status !== 'loading') {
      setSlow(false);
      return;
    }
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(timer);
  }, [status, query]);

  const failed = typed && status === 'error';
  const empty = typed && status === 'done' && options.length === 0;
  const count = options.length;
  // Until 'Searching' is due the status keeps its words, so it says nothing new
  const lastStatus = useRef('');
  let statusText = lastStatus.current;
  if (!(status === 'loading' && !slow)) {
    statusText = failed
      ? 'Search is not working right now.'
      : status === 'loading'
        ? 'Searching'
        : !typed || status === 'idle'
          ? ''
          : empty
            ? `No results for "${words}"`
            : `${formatCount(count)} ${count === 1 ? 'result' : 'results'}`;
  }
  lastStatus.current = statusText;
  // The status keeps its old visibility with its old words, so the old words never show
  const lastHidden = useRef(true);
  let hideStatus = lastHidden.current;
  if (!(status === 'loading' && !slow)) hideStatus = failed || empty || !statusText;
  lastHidden.current = hideStatus;

  // Keep the highlighted row in view as the arrows move it
  const activeId = listOpen ? optionId(at) : undefined;
  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView?.({ block: 'nearest' });
  }, [activeId]);

  const focusField = () => document.getElementById(fieldId)?.focus();

  function keyDown(e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const action = comboboxKey({ key: e.key, isComposing: e.nativeEvent.isComposing, keyCode: e.keyCode }, at, count);
    if (!action) return;
    e.preventDefault();
    if ('move' in action) setActive(action.move);
    else document.getElementById(optionId(action.pick))?.click();
  }

  let index = -1;
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="medium" initialFocus="body" aria-label={ariaLabel} placement="top">
      <div className="flex flex-col gap-medium">
        <TextField
          id={fieldId}
          type="search"
          aria-label={ariaLabel}
          placeholder={placeholder}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={keyDown}
          {...comboboxProps({ listId, open: listOpen, activeId })}
        />
        {/* The empty and error boxes show their own words, so the status is read but not shown twice */}
        <p role="status" className={hideStatus ? 'sr-only' : 'text-caption text-fg-secondary'}>
          {statusText}
        </p>
        {failed ? (
          <EmptyBox
            size="small"
            icon={SearchX}
            text="Search is not working right now."
            secondText="Check your connection, then try again."
            action={
              <Button
                size="medium"
                type="secondary"
                state="enabled"
                label="Try Again"
                onClickButton={() => {
                  focusField();
                  onRetry?.();
                }}
              />
            }
          />
        ) : empty ? (
          <EmptyBox
            size="small"
            icon={Search}
            text={`No results for "${words}"`}
            secondText="Check the spelling, or search for fewer words."
            action={
              <Button
                size="medium"
                type="secondary"
                state="enabled"
                label="Clear Search"
                onClickButton={() => {
                  focusField();
                  onQueryChange('');
                }}
              />
            }
          />
        ) : (
          listOpen && (
            // On a phone the list scrolls under the field, which stays put
            <div aria-busy={status === 'loading' || undefined} className="max-h-[60dvh] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
              <Menu role="listbox" id={listId} aria-label={typed ? 'Results' : 'Recent'} width="100%">
                {shown.map((group, gi) => (
                  <div key={gi} role="group" aria-labelledby={`${uid}-group-${gi}`}>
                    <div id={`${uid}-group-${gi}`} className="px-2 pb-1 pt-2 text-caption text-fg-secondary">
                      {group.label}
                    </div>
                    {group.items.map((item) => {
                      index += 1;
                      const i = index;
                      return (
                        <NextLink
                          key={item.id}
                          id={optionId(i)}
                          role="option"
                          aria-selected={i === at}
                          tabIndex={-1}
                          onClick={onClose}
                          onMouseMove={() => setActive(i)}
                          className={`flex items-start gap-2 rounded-control p-2 text-left ${stateTransition} ${focusRing} hover:bg-background-accent200 ${i === at ? 'bg-background-accent200' : ''}`}
                          href={item.href}
                        >
                          <IconSlot icon={item.icon ?? item.iconName} className="size-5 shrink-0 text-fg-secondary" />
                          <span className="flex min-w-0 flex-col">
                            <span className="text-body2 text-fg-primary">
                              <Marked text={item.title} query={words} />
                            </span>
                            {item.secondLabel && <span className="truncate text-caption text-fg-secondary">{item.secondLabel}</span>}
                            {item.excerpt && (
                              <span className="line-clamp-2 text-caption text-fg-secondary">
                                <Marked text={item.excerpt} query={words} />
                              </span>
                            )}
                          </span>
                        </NextLink>
                      );
                    })}
                  </div>
                ))}
              </Menu>
            </div>
          )
        )}
      </div>
    </Modal>
  );
}

export { SearchDialog };
