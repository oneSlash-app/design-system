'use client';
import React, { useId } from 'react';
export default function Navigation({ children, className = '', 'aria-label': ariaLabel, }) {
    return (<nav aria-label={ariaLabel} className={`
        bg-background-default
        border-r border-misc-divider
        p-2 flex flex-col gap-0.5
        ${className}
      `}>
      {children}
    </nav>);
}
// A labelled set of items inside a Navigation. A `role="group"` suits it because Navigation's
// items are rows, not a list: the group needs no list markup, and it keeps the label tied to them.
export function NavigationGroup({ label, children }) {
    const labelId = useId();
    return (<div role="group" aria-labelledby={labelId} className="flex flex-col gap-0.5 mt-3 first:mt-0">
      <div id={labelId} className="px-2 pb-1 text-caption text-fg-secondary">
        {label}
      </div>
      {children}
    </div>);
}
export { Navigation };
