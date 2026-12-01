import React from 'react';
import Heading from './heading';

interface TitleBarProps {
  /** The page's or the pane's name */
  title: string;
  /** The heading's element. Default 1, for a page; a pane takes 2. */
  level?: 1 | 2 | 3 | 4;
  /** A Button before the title that goes one step up, e.g. 'Back to Inbox' */
  back?: React.ReactNode;
  /** Buttons at the end of the row. They never shrink; a long title wraps instead. `actionsWrap` changes this. */
  actions?: React.ReactNode;
  /** Below md the `actions` take their own line under the title, as `back` does above it, for a control too wide to sit beside the title (a range switch). From md up nothing changes. Ignored with `phoneActions`. */
  actionsBelow?: boolean;
  /**
   * The actions move to their own line when the column leaves the title less than 15rem. It follows the column's
   * width, not the window's. Default false. There the actions also wrap among themselves, and with `back` a
   * narrow column can give Back a line of its own from md up too. The DOM order, the focus order and the heading
   * stay the same, so a screen reader hears no difference. Ignored with `phoneActions`.
   */
  actionsWrap?: boolean;
  /** Below md these replace `actions`: the main action and a More menu holding the rest */
  phoneActions?: React.ReactNode;
  /** One line under the title: a status Tag, an AvatarStack, short facts. It wraps at every width and is not part of the heading. */
  meta?: React.ReactNode;
  /** The heading's id */
  id?: string;
}

// One row from md up: back, the title, then the actions. Below md Back takes its own line above the title.
// A row without Back is one row at every width. `actionsBelow` and `actionsWrap` let it take more lines.
// The heading takes tabIndex -1 so a page or a pane can move focus to it (a pane does on open) without
// adding it to the tab order.
export default function TitleBar({ title, level = 1, back, actions, actionsBelow = false, actionsWrap = false, phoneActions, meta, id }: TitleBarProps) {
  const below = actionsBelow && !phoneActions;
  const wrap = actionsWrap && !phoneActions;
  // 15rem is the room the title keeps before the actions leave its line
  const titleBasis = wrap ? ' basis-60' : '';
  return (
    <div className={`flex min-w-0 items-center gap-2${wrap ? ' flex-wrap' : back || below ? ' flex-wrap md:flex-nowrap' : ''}`}>
      {back && <div className="flex shrink-0 basis-full items-center md:basis-auto">{back}</div>}
      {meta ? (
        <div className={`flex min-w-0 flex-1 flex-col gap-1${titleBasis}`}>
          <Heading level={level} size="h5" id={id} tabIndex={-1} className="min-w-0 break-words outline-none">
            {title}
          </Heading>
          <div className="flex flex-wrap items-center gap-small text-body2 text-fg-secondary">{meta}</div>
        </div>
      ) : (
        <Heading level={level} size="h5" id={id} tabIndex={-1} className={`min-w-0 flex-1 break-words outline-none${titleBasis}`}>
          {title}
        </Heading>
      )}
      {actions && <div className={`${phoneActions ? 'hidden md:flex' : 'flex'} ${wrap ? 'max-w-full flex-wrap' : 'shrink-0'} items-center gap-2${below ? ' basis-full md:basis-auto' : ''}`}>{actions}</div>}
      {phoneActions && <div className="flex shrink-0 items-center gap-2 md:hidden">{phoneActions}</div>}
    </div>
  );
}

export { TitleBar };
