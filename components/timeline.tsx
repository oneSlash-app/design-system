'use client';
import React from 'react';
import { Bot } from 'lucide-react';
import UserImage from './userImage';
import Tag from './tag';
import Link from './link';
import { focusRing, stateTransition } from './sharedStyles';

export interface TimelineItem {
  id: string;
  title: string;
  /** The time as the caller wrote it ('Nov 16, 2026, 2:40 PM'), so the server and the browser print the same */
  when: string;
  /** The ISO value for `<time dateTime>` */
  dateTime: string;
  /** Who did it. `agent` shows the agent face and no picture. */
  actor?: { name: string; imageUrl?: string; agent?: boolean };
  detail?: string;
  /** Makes the title a link. Ignored with `onSelect`: the row is a button then, and a link cannot sit in a button. */
  href?: string;
  tag?: { label: string; color?: 'info' | 'warning' | 'error' | 'success' };
}

export interface TimelineProps {
  items: TimelineItem[];
  'aria-label'?: string;
  /** The row marked `aria-current="true"`, with the selected fill. Only with `onSelect`. */
  selectedId?: string;
  /** Makes each row one button that calls this with the row's id */
  onSelect?: (id: string) => void;
  id?: string;
}

// A history or an activity feed: who did what, and when. An ordered list in the caller's order
// (newest first). Each row has a dot level with the title's first line and a line down to the next
// row; the last row has no line. The dot is the same for every row, so color carries nothing.
// With `onSelect` each row is one button and every row is a tab stop: a history is read top to
// bottom, not moved through, so there is no roving focus. Empty `items` renders nothing; the caller
// shows `EmptyBox`. Not a `StepList`: a step list is a plan's status, a timeline has actors and times.
export default function Timeline({ items, 'aria-label': ariaLabel, selectedId, onSelect, id }: TimelineProps) {
  if (items.length === 0) return null;
  const selectable = !!onSelect;

  return (
    <ol role="list" id={id} aria-label={ariaLabel} className="flex flex-col">
      {items.map((item, i) => {
        const last = i === items.length - 1;
        const selected = selectable && item.id === selectedId;
        const title = (
          <span className="break-words text-body1 text-fg-primary">
            {item.href && !selectable ? <Link href={item.href}>{item.title}</Link> : item.title}
          </span>
        );
        const body = (
          <>
            {title}
            <span className="flex flex-wrap items-center gap-small text-body2 text-fg-secondary">
              {item.actor && (
                <>
                  <UserImage
                    decorative
                    size={20}
                    userHandle={item.actor.name}
                    userImgUrl={item.actor.agent ? undefined : item.actor.imageUrl}
                    icon={item.actor.agent ? Bot : undefined}
                  />
                  <span>{item.actor.name}</span>
                  <span aria-hidden="true"> · </span>
                </>
              )}
              <time dateTime={item.dateTime}>{item.when}</time>
            </span>
            {item.detail && <span className="break-words text-body2 text-fg-secondary">{item.detail}</span>}
            {item.tag && (
              <span className="flex pt-small">
                <Tag variant="dot" size="small" color={item.tag.color} label={item.tag.label} />
              </span>
            )}
          </>
        );
        return (
          <li key={item.id} className={`flex gap-small ${last ? '' : 'pb-medium'}`}>
            <span aria-hidden="true" className={`flex w-6 flex-shrink-0 flex-col items-center ${selectable ? 'pt-small' : ''} ${last ? '' : '-mb-medium'}`}>
              <span className="flex h-6 items-center justify-center">
                <span className="w-2.5 h-2.5 rounded-full bg-fg-secondary" />
              </span>
              {!last && <span className="w-px flex-1 bg-misc-divider" />}
            </span>
            {selectable ? (
              <button
                type="button"
                aria-current={selected ? 'true' : undefined}
                onClick={() => onSelect(item.id)}
                className={`flex min-w-0 flex-1 w-full flex-col text-left px-medium py-small rounded-control cursor-pointer ${selected ? 'bg-background-accent200' : 'hover:bg-background-accent100'} ${stateTransition} ${focusRing}`}
              >
                {body}
              </button>
            ) : (
              <span className="flex min-w-0 flex-1 flex-col">{body}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
