import React from 'react';
import { stateTransition } from './sharedStyles';
var tones = { default: '', highlight: ' bg-background-accent100' };
// Opacity only: the actions stay in the tab order, so focus inside the row can reveal them,
// and they take their space at all times, so showing them moves nothing.
var actionsReveal = 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100';
// One message in a chat list.
export default function Message(_a) {
    var avatar = _a.avatar, name = _a.name, meta = _a.meta, children = _a.children, footer = _a.footer, actions = _a.actions, _b = _a.compact, compact = _b === void 0 ? false : _b, _c = _a.tone, tone = _c === void 0 ? 'default' : _c, ariaLabel = _a["aria-label"];
    var header = !compact && (name || meta);
    return (<article aria-label={ariaLabel} className={"group flex items-start gap-medium px-2 py-1 rounded-control".concat(tones[tone])}>
      <div className="flex-shrink-0 w-6">{compact ? null : avatar}</div>
      <div className="flex flex-col flex-1 min-w-0 gap-small">
        {header && (<div className="flex flex-wrap items-center gap-medium">
            {name && <span className="text-body1 font-medium text-fg-primary">{name}</span>}
            {meta}
          </div>)}
        <div className="break-words">{children}</div>
        {footer && <div>{footer}</div>}
      </div>
      {actions && <div className={"flex flex-shrink-0 items-center gap-small ".concat(actionsReveal, " ").concat(stateTransition)}>{actions}</div>}
    </article>);
}
