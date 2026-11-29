import React from 'react';
import Heading from './heading';
// One row from md up: back, the title, then the actions. Below md Back takes its own line above the title.
// A row without Back is one row at every width. The heading takes tabIndex -1 so a page or a pane can
// move focus to it (a pane does on open) without adding it to the tab order.
export default function TitleBar(_a) {
    var title = _a.title, _b = _a.level, level = _b === void 0 ? 1 : _b, back = _a.back, actions = _a.actions, _c = _a.actionsBelow, actionsBelow = _c === void 0 ? false : _c, phoneActions = _a.phoneActions, meta = _a.meta, id = _a.id;
    var below = actionsBelow && !phoneActions;
    return (<div className={"flex min-w-0 items-center gap-2".concat(back || below ? ' flex-wrap md:flex-nowrap' : '')}>
      {back && <div className="flex shrink-0 basis-full items-center md:basis-auto">{back}</div>}
      {meta ? (<div className="flex min-w-0 flex-1 flex-col gap-1">
          <Heading level={level} size="h5" id={id} tabIndex={-1} className="min-w-0 break-words outline-none">
            {title}
          </Heading>
          <div className="flex flex-wrap items-center gap-small text-body2 text-fg-secondary">{meta}</div>
        </div>) : (<Heading level={level} size="h5" id={id} tabIndex={-1} className="min-w-0 flex-1 break-words outline-none">
          {title}
        </Heading>)}
      {actions && <div className={"".concat(phoneActions ? 'hidden md:flex' : 'flex', " shrink-0 items-center gap-2").concat(below ? ' basis-full md:basis-auto' : '')}>{actions}</div>}
      {phoneActions && <div className="flex shrink-0 items-center gap-2 md:hidden">{phoneActions}</div>}
    </div>);
}
export { TitleBar };
