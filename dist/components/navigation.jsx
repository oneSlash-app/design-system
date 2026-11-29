'use client';
import React, { useId } from 'react';
export default function Navigation(_a) {
    var children = _a.children, _b = _a.className, className = _b === void 0 ? '' : _b, ariaLabel = _a["aria-label"];
    return (<nav aria-label={ariaLabel} className={"\n        bg-background-default\n        border-r border-misc-divider\n        p-2 flex flex-col gap-0.5\n        ".concat(className, "\n      ")}>
      {children}
    </nav>);
}
// A labelled set of items inside a Navigation. A `role="group"` suits it because Navigation's
// items are rows, not a list: the group needs no list markup, and it keeps the label tied to them.
export function NavigationGroup(_a) {
    var label = _a.label, children = _a.children;
    var labelId = useId();
    return (<div role="group" aria-labelledby={labelId} className="flex flex-col gap-0.5 mt-3 first:mt-0">
      <div id={labelId} className="px-2 pb-1 text-caption text-fg-secondary">
        {label}
      </div>
      {children}
    </div>);
}
export { Navigation };
