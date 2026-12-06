import React from 'react';

interface KeyCapProps {
  /** The keys, one word each, in the order they are pressed: ['Cmd', 'Shift', 'Z']. Each is drawn as its own cap. */
  keys: string[];
  /** `small` sits in a line of body2 text or a list row; `medium` beside body1 text. Default 'small'. */
  size?: 'small' | 'medium';
}

const sizes = {
  small: 'min-w-5 h-5 px-1 text-caption',
  medium: 'min-w-6 h-6 px-1.5 text-body2',
};

/**
 * Keys drawn as caps, one per key, with no plus sign between them: a shortcut shown in a list or a help page.
 * It is a `<kbd>` with a `<kbd>` per key, so a screen reader reads the words. Write the keys as words a person
 * reads ('Cmd', 'Ctrl', 'Shift', 'Enter'), never as symbols alone. A menu row shows its shortcut as text in
 * `MenuItem`'s `tag`, not as caps.
 */
export default function KeyCap({ keys, size = 'small' }: KeyCapProps) {
  return (
    <kbd className="inline-flex items-center gap-1 font-mono">
      {keys.map((key, i) => (
        <kbd
          key={`${key}-${i}`}
          className={`inline-flex items-center justify-center rounded-control border border-b-2 border-misc-divider bg-background-panel font-mono text-fg-primary ${sizes[size]}`}
        >
          {key}
        </kbd>
      ))}
    </kbd>
  );
}

export { KeyCap };
