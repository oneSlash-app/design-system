import React from 'react';
export interface TimelineItem {
    id: string;
    title: string;
    /** The time as the caller wrote it ('Nov 16, 2026, 2:40 PM'), so the server and the browser print the same */
    when: string;
    /** The ISO value for `<time dateTime>` */
    dateTime: string;
    /** Who did it. `agent` shows the agent face and no picture. */
    actor?: {
        name: string;
        imageUrl?: string;
        agent?: boolean;
    };
    detail?: string;
    /** Makes the title a link. Ignored with `onSelect`: the row is a button then, and a link cannot sit in a button. */
    href?: string;
    tag?: {
        label: string;
        color?: 'info' | 'warning' | 'error' | 'success';
    };
}
export interface TimelineProps {
    items: TimelineItem[];
    'aria-label'?: string;
    /** The row marked `aria-current="true"`, with the selected fill. Only with `onSelect`. */
    selectedId?: string;
    /** Makes each row one button that calls this with the row's id */
    onSelect?: (id: string) => void;
    id?: string;
}
export default function Timeline({ items, 'aria-label': ariaLabel, selectedId, onSelect, id }: TimelineProps): React.JSX.Element | null;
