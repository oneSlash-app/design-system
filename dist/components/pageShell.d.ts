import React from 'react';
interface PageShellProps extends React.ComponentPropsWithoutRef<'main'> {
    children: React.ReactNode;
    /** Let the column grow from the 2xl breakpoint, for pages with wide figures. */
    wide?: boolean;
    /** Let the column run the full width of the window, for a page that is a feed of images. Keeps the side space. */
    fluid?: boolean;
    /**
     * A column beside the page, for an `OnThisPage`: 220px and sticky from the xl breakpoint, hidden below it. It sticks below a `SiteHeader` (`--os-header-offset`).
     * Not for content a phone needs.
     */
    aside?: React.ReactNode;
}
export default function PageShell({ children, wide, fluid, aside, className, ...rest }: PageShellProps): React.JSX.Element;
export {};
