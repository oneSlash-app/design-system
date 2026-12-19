import React from 'react';
import Heading from './heading';
// One row from md up: back, the title, then the actions. Below md Back takes its own line above the title.
// A row without Back is one row at every width. `actionsBelow` and `actionsWrap` let it take more lines.
// The heading takes tabIndex -1 so a page or a pane can move focus to it (a pane does on open) without
// adding it to the tab order.
export default function TitleBar({ title, level = 1, back, actions, actionsBelow = false, actionsWrap = false, phoneActions, meta, id }) {
    const below = actionsBelow && !phoneActions;
    const wrap = actionsWrap && !phoneActions;
    // 15rem is the room the title keeps before the actions leave its line
    const titleBasis = wrap ? ' basis-60' : '';
    return (<div className={`flex min-w-0 items-center gap-2${wrap ? ' flex-wrap' : back || below ? ' flex-wrap md:flex-nowrap' : ''}`}>
      {back && <div className="flex shrink-0 basis-full items-center md:basis-auto">{back}</div>}
      {meta ? (<div className={`flex min-w-0 flex-1 flex-col gap-1${titleBasis}`}>
          <Heading level={level} size="h5" id={id} tabIndex={-1} className="min-w-0 break-words outline-none">
            {title}
          </Heading>
          <div className="flex flex-wrap items-center gap-small text-body2 text-fg-secondary">{meta}</div>
        </div>) : (<Heading level={level} size="h5" id={id} tabIndex={-1} className={`min-w-0 flex-1 break-words outline-none${titleBasis}`}>
          {title}
        </Heading>)}
      {actions && <div className={`${phoneActions ? 'hidden md:flex' : 'flex'} ${wrap ? 'max-w-full flex-wrap' : 'shrink-0'} items-center gap-2${below ? ' basis-full md:basis-auto' : ''}`}>{actions}</div>}
      {phoneActions && <div className="flex shrink-0 items-center gap-2 md:hidden">{phoneActions}</div>}
    </div>);
}
export { TitleBar };
