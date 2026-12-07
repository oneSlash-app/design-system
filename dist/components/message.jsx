import React, { forwardRef } from 'react';
import { stateTransition } from './sharedStyles';
var tones = { default: '', highlight: ' bg-background-accent100' };
// Opacity only: the actions stay in the tab order, so focus inside the row can reveal them,
// and they take their space at all times, so showing them moves nothing.
var actionsReveal = 'opacity-0 group-hover/message:opacity-100 group-focus-within/message:opacity-100 [@media(hover:none)]:opacity-100';
// One message in a chat list. The list that holds the rows owns `role="log"` (or `feed`), not the row.
// A named group, so `group-hover:` marks inside the body (RadioGroup, Checkbox) ignore the row,
// and an outer `.group` does not reveal the actions.
// The ref reaches the `<article>`, so a page can scroll to a row. The row is not a tab stop, so `focus()` on it does nothing.
var Message = forwardRef(function Message(_a, ref) {
    var avatar = _a.avatar, name = _a.name, meta = _a.meta, children = _a.children, footer = _a.footer, actions = _a.actions, _b = _a.actionsVisible, actionsVisible = _b === void 0 ? false : _b, _c = _a.compact, compact = _c === void 0 ? false : _c, _d = _a.tone, tone = _d === void 0 ? 'default' : _d, ariaLabel = _a["aria-label"], id = _a.id;
    var header = !compact && (name || meta);
    return (<article ref={ref} id={id} aria-label={ariaLabel} className={"group/message flex items-start gap-medium px-2 py-1 rounded-control".concat(tones[tone])}>
      <div className="flex-shrink-0 w-6">{compact ? null : avatar}</div>
      <div className="flex flex-col flex-1 min-w-0 gap-small">
        {header && (<div className="flex flex-wrap items-center gap-medium">
            {name && <span className="min-w-0 break-words text-body1 font-medium text-fg-primary">{name}</span>}
            {meta}
          </div>)}
        <div className="break-words">{children}</div>
        {footer && <div>{footer}</div>}
      </div>
      {actions && <div className={"flex flex-shrink-0 items-center gap-small ".concat(actionsVisible ? '' : "".concat(actionsReveal, " ")).concat(stateTransition)}>{actions}</div>}
    </article>);
});
export default Message;
