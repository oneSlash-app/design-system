import React from 'react';
import { emojiGroups, quickEmoji, type EmojiEntry, type EmojiGroup } from '../internal/emoji';
export type { EmojiEntry, EmojiGroup };
export { emojiGroups, quickEmoji };
interface EmojiPickerProps {
    /** Prefix for the ids: the search field is `<id>-search`, the status line `<id>-status`, a group's heading `<id>-group-<group id>`. */
    id: string;
    /** Called with the emoji on a click, Enter or Space. Inside a `<Popover returnFocus>`, close the Popover here. */
    onPick: (emoji: EmojiEntry) => void;
    /**
     * The emoji (`char`) the person has already used, shown pressed. Given (even `[]`), every emoji is a toggle
     * button with `aria-pressed`, as for reactions; left out, they are plain buttons, as for inserting text.
     */
    selected?: string[];
    /** The groups to show. Defaults to the 96 built-in emoji in six groups. */
    groups?: EmojiGroup[];
    /** The row shown first as 'Frequently used'. Defaults to the six quick emoji; `[]` hides it. */
    frequent?: EmojiEntry[];
    /** Names the picker. */
    'aria-label'?: string;
}
export default function EmojiPicker({ id, onPick, selected, groups, frequent, 'aria-label': ariaLabel, }: EmojiPickerProps): React.JSX.Element;
