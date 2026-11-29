import React from 'react';
interface Person {
    name: string;
    imageUrl?: string;
}
interface AvatarStackProps {
    people: Person[];
    /** The most circles shown, the '+N' one included. Default 4. */
    max?: number;
    /** Face diameter in pixels. Default 24. */
    size?: number;
    /** The spoken name of the group. Defaults to the names, e.g. 'Dana Lee, Ben Carter and 4 others'. */
    'aria-label'?: string;
    /** Makes the stack one button. The caller anchors a Popover on `event.currentTarget` to list everyone. */
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    /** With `onClick`: what the button opens, such as `'dialog'` for a Popover */
    'aria-haspopup'?: 'dialog' | 'menu' | 'listbox' | 'true';
    /** With `onClick`: whether what it opens is open now */
    'aria-expanded'?: boolean;
}
export default function AvatarStack({ people, max, size, 'aria-label': ariaLabel, onClick, 'aria-haspopup': ariaHasPopup, 'aria-expanded': ariaExpanded, }: AvatarStackProps): React.JSX.Element | null;
export {};
