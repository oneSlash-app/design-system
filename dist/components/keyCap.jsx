import React from 'react';
var sizes = {
    small: 'min-w-5 h-5 px-1 text-caption',
    medium: 'min-w-6 h-6 px-1.5 text-body2',
};
/**
 * Keys drawn as caps, one per key, with no plus sign between them: a shortcut shown in a list or a help page.
 * It is a `<kbd>` with a `<kbd>` per key, so a screen reader reads the words. Write the keys as words a person
 * reads ('Cmd', 'Ctrl', 'Shift', 'Enter'), never as symbols alone. A menu row shows its shortcut as text in
 * `MenuItem`'s `tag`, not as caps.
 */
export default function KeyCap(_a) {
    var keys = _a.keys, _b = _a.size, size = _b === void 0 ? 'small' : _b;
    return (<kbd className="inline-flex items-center gap-1 font-mono">
      {keys.map(function (key, i) { return (<kbd key={"".concat(key, "-").concat(i)} className={"inline-flex items-center justify-center rounded-control border border-b-2 border-misc-divider bg-background-panel font-mono text-fg-primary ".concat(sizes[size])}>
          {key}
        </kbd>); })}
    </kbd>);
}
export { KeyCap };
