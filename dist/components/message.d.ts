import React from 'react';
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
    /** A row of `IconButton`s at the top right. Shown while the pointer is on the row or focus is inside it, and always on a device without hover.
     * Keep them to quick actions; a control that must always be visible, such as Stop, belongs in `footer`. */
    actions?: React.ReactNode;
    /** Shows the actions at all times, for example while a menu opened from one of them is open, so its button stays on screen */
    actionsVisible?: boolean;
    /** A follow-on message from the same sender: no avatar and no header; the body lines up with the one above */
    compact?: boolean;
    /** `highlight` gives the row the accent100 background, for a search hit or a mention */
    tone?: 'default' | 'highlight';
    /** Pass it on every row, compact ones too, with the sender and the time: a compact row shows neither. */
    'aria-label'?: string;
    /** On the row, so a search hit can scroll to it */
    id?: string;
}
export default function Message({ avatar, name, meta, children, footer, actions, actionsVisible, compact, tone, 'aria-label': ariaLabel, id, }: MessageProps): React.JSX.Element;
export {};
