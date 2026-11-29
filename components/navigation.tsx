'use client';
import React, { useId } from 'react';

interface NavigationProps {
  children: React.ReactNode;
  className?: string;
  /** Names the landmark when a page has more than one nav, e.g. "Settings". */
  'aria-label'?: string;
}

export default function Navigation({
  children,
  className = '',
  'aria-label': ariaLabel,
}: NavigationProps) {
  return (
    <nav
      aria-label={ariaLabel}
      className={`
        bg-background-default
        border-r border-misc-divider
        p-2 flex flex-col gap-0.5
        ${className}
      `}
    >
      {children}
    </nav>
  );
}

interface NavigationGroupProps {
  /** The small label above the items. It names the group for a screen reader. */
  label: string;
  children: React.ReactNode;
}

// A labelled set of items inside a Navigation. A `role="group"` suits it because Navigation's
// items are rows, not a list: the group needs no list markup, and it keeps the label tied to them.
export function NavigationGroup({ label, children }: NavigationGroupProps) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-0.5 mt-3 first:mt-0">
      <div id={labelId} className="px-2 pb-1 text-caption text-fg-secondary">
        {label}
      </div>
      {children}
    </div>
  );
}

export { Navigation };
