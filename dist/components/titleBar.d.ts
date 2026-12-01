import React from 'react';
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
export default function TitleBar({ title, level, back, actions, actionsBelow, actionsWrap, phoneActions, meta, id }: TitleBarProps): React.JSX.Element;
export { TitleBar };
