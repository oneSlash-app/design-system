import React from 'react';
export interface PageShellProps extends React.ComponentPropsWithoutRef<'main'> {
    children: React.ReactNode;
    /** Let the column grow from the 2xl breakpoint, for pages with wide figures. */
    wide?: boolean;
    /** Let the column run the full width of the window, for a page that is a feed of images. Keeps the side space. */
    fluid?: boolean;
    /**
     * A column beside the page, for an `OnThisPage`: 220px and sticky from the xl breakpoint, hidden below it. It sticks below a `SiteHeader` (`--os-header-offset`).
     * The page also gives each level 2 and 3 heading with an `id` a scroll margin the height of that header, so a `#hash` link lands below it.
     * Not for content a phone needs.
     */
    aside?: React.ReactNode;
    /** Which side of the page the `aside` is on. `start` puts it on the left, before the page in the markup, so Tab order matches what is seen. Shows from the xl breakpoint only. Does nothing without `aside`. */
    asideSide?: 'end' | 'start';
    /**
     * The page is a stack of `SiteSection`s, which bring their own width and space. The `<main>` adds no column and no padding,
     * so the first section can start right under a `SiteHeader` (with `underHeader`). `wide`, `fluid`, `aside` and `asideSide` do nothing with it.
     */
    sections?: boolean;
}
declare const PageShell: React.ForwardRefExoticComponent<PageShellProps & React.RefAttributes<HTMLElement>>;
export default PageShell;
