import React from 'react';
interface KeyCapProps {
    /** The keys, one word each, in the order they are pressed: ['Cmd', 'Shift', 'Z']. Each is drawn as its own cap. */
    keys: string[];
    /** `small` sits in a line of body2 text or a list row; `medium` beside body1 text. Default 'small'. */
    size?: 'small' | 'medium';
}
/**
 * Keys drawn as caps, one per key, with no plus sign between them: a shortcut shown in a list or a help page.
 * It is a `<kbd>` with a `<kbd>` per key, so a screen reader reads the words. Write the keys as words a person
 * reads ('Cmd', 'Ctrl', 'Shift', 'Enter'), never as symbols alone. A menu row shows its shortcut as text in
 * `MenuItem`'s `tag`, not as caps.
 */
export default function KeyCap({ keys, size }: KeyCapProps): React.JSX.Element;
export { KeyCap };
