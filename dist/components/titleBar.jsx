import React from 'react';
import Heading from './heading';
// One row: back, the title, then the actions. The heading takes tabIndex -1 so a page or a pane can
// move focus to it (a pane does on open) without adding it to the tab order.
export default function TitleBar(_a) {
    var title = _a.title, _b = _a.level, level = _b === void 0 ? 1 : _b, back = _a.back, actions = _a.actions, phoneActions = _a.phoneActions, id = _a.id;
    return (<div className="flex min-w-0 items-center gap-2">
      {back && <div className="flex shrink-0 items-center">{back}</div>}
      <Heading level={level} size="h5" id={id} tabIndex={-1} className="min-w-0 flex-1 break-words outline-none">
        {title}
      </Heading>
      {actions && <div className={"".concat(phoneActions ? 'hidden md:flex' : 'flex', " shrink-0 items-center gap-2")}>{actions}</div>}
      {phoneActions && <div className="flex shrink-0 items-center gap-2 md:hidden">{phoneActions}</div>}
    </div>);
}
export { TitleBar };
