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
    /** A row of `IconButton`s at the top right. Shown while the pointer is on the row or focus is inside it, and always on a device without hover. */
    actions?: React.ReactNode;
    /** A follow-on message from the same sender: no avatar and no header; the body lines up with the one above */
    compact?: boolean;
    /** `highlight` gives the row the accent100 background, for a search hit or a mention */
    tone?: 'default' | 'highlight';
    'aria-label'?: string;
}
export default function Message({ avatar, name, meta, children, footer, actions, compact, tone, 'aria-label': ariaLabel, }: MessageProps): React.JSX.Element;
export {};
