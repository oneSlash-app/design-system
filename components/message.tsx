import React from 'react';
import { stateTransition } from './sharedStyles';

interface MessageProps {
  /** A `UserImage`, in a 24px slot on the left. Not shown when `compact`. */
  avatar?: React.ReactNode;
  /** The sender, at the start of the header line */
  name?: string;
  /** Shown after the name on the header line: a `Tag`, a model line, a `TimeStamp` */
  meta?: React.ReactNode;
  /** The body */
  children: React.ReactNode;
  /** Under the body: sources, attachments, reactions */
  footer?: React.ReactNode;
  /** A row of `IconButton`s at the top right. Shown while the pointer is on the row or focus is inside it, and always on a device without hover. */
  actions?: React.ReactNode;
  /** A follow-on message from the same sender: no avatar and no header; the body lines up with the one above */
  compact?: boolean;
  /** `highlight` gives the row the accent100 background, for a search hit or a mention */
  tone?: 'default' | 'highlight';
  'aria-label'?: string;
}

const tones = { default: '', highlight: ' bg-background-accent100' };

// Opacity only: the actions stay in the tab order, so focus inside the row can reveal them,
// and they take their space at all times, so showing them moves nothing.
const actionsReveal =
  'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100';

// One message in a chat list.
export default function Message({
  avatar,
  name,
  meta,
  children,
  footer,
  actions,
  compact = false,
  tone = 'default',
  'aria-label': ariaLabel,
}: MessageProps) {
  const header = !compact && (name || meta);
  return (
    <article aria-label={ariaLabel} className={`group flex items-start gap-medium px-2 py-1 rounded-control${tones[tone]}`}>
      <div className="flex-shrink-0 w-6">{compact ? null : avatar}</div>
      <div className="flex flex-col flex-1 min-w-0 gap-small">
        {header && (
          <div className="flex flex-wrap items-center gap-medium">
            {name && <span className="text-body1 font-medium text-fg-primary">{name}</span>}
            {meta}
          </div>
        )}
        <div className="break-words">{children}</div>
        {footer && <div>{footer}</div>}
      </div>
      {actions && <div className={`flex flex-shrink-0 items-center gap-small ${actionsReveal} ${stateTransition}`}>{actions}</div>}
    </article>
  );
}
