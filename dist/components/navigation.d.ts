import React from 'react';
interface NavigationProps {
    children: React.ReactNode;
    className?: string;
    /** Names the landmark when a page has more than one nav, e.g. "Settings". */
    'aria-label'?: string;
}
export default function Navigation({ children, className, 'aria-label': ariaLabel, }: NavigationProps): React.JSX.Element;
interface NavigationGroupProps {
    /** The small label above the items. It names the group for a screen reader. */
    label: string;
    children: React.ReactNode;
}
export declare function NavigationGroup({ label, children }: NavigationGroupProps): React.JSX.Element;
export { Navigation };
