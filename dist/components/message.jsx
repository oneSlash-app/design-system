import React, { forwardRef } from 'react';
import { stateTransition } from './sharedStyles';
const tones = { default: '', highlight: ' bg-background-accent100' };
// Opacity only: the actions stay in the tab order, so focus inside the row can reveal them,
// and they take their space at all times, so showing them moves nothing.
const actionsReveal = 'opacity-0 group-hover/message:opacity-100 group-focus-within/message:opacity-100 [@media(hover:none)]:opacity-100';
// One message in a chat list. The list that holds the rows owns `role="log"` (or `feed`), not the row.
// A named group, so `group-hover:` marks inside the body (RadioGroup, Checkbox) ignore the row,
// and an outer `.group` does not reveal the actions.
// The ref reaches the `<article>`, so a page can scroll to a row. The row is not a tab stop, so `focus()` on it does nothing.
const Message = forwardRef(function Message({ avatar, name, meta, children, footer, actions, actionsVisible = false, compact = false, tone = 'default', 'aria-label': ariaLabel, id, }, ref) {
    const header = !compact && (name || meta);
    return (<article ref={ref} id={id} aria-label={ariaLabel} className={`group/message flex items-start gap-medium px-2 py-1 rounded-control${tones[tone]}`}>
      <div className="flex-shrink-0 w-6">{compact ? null : avatar}</div>
      <div className="flex flex-col flex-1 min-w-0 gap-small">
        {header && (<div className="flex flex-wrap items-center gap-medium">
            {name && <span className="min-w-0 break-words text-body1 font-medium text-fg-primary">{name}</span>}
            {meta}
          </div>)}
        <div className="break-words">{children}</div>
        {footer && <div>{footer}</div>}
      </div>
      {actions && <div className={`flex flex-shrink-0 items-center gap-small ${actionsVisible ? '' : `${actionsReveal} `}${stateTransition}`}>{actions}</div>}
    </article>);
});
export default Message;
