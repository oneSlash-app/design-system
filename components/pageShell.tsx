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

// The frame of a page: the column, its side space, and the space between sections.
// Anything else given (data-* attributes, an id) goes to the <main>. So does a ref, so a page can move focus there (with tabIndex -1).
const PageShell = React.forwardRef<HTMLElement, PageShellProps>(function PageShell({ children, wide = false, fluid = false, aside, asideSide = 'end', sections = false, className = '', ...rest }, ref) {
  if (sections) {
    return (
      <main ref={ref} className={`min-h-screen ${className}`} {...rest}>
        {children}
      </main>
    );
  }

  if (aside) {
    // The page column and the aside sit side by side from xl, centered together. The aside is on the right, or on the left with asideSide="start",
    // where a long word, such as one typed in a filter, wraps inside the 220px
    const start = asideSide === 'start';
    const asideColumn = (
      <div className={`sticky top-[calc(var(--os-header-offset,0px)+1.5rem)] ${start ? 'ml-xxlarge break-words' : 'mr-xxlarge'} mt-giant hidden max-h-[calc(100dvh-var(--os-header-offset,0px)-3rem)] w-[220px] shrink-0 overflow-y-auto xl:block`}>
        {aside}
      </div>
    );
    return (
      <main ref={ref} className={`min-h-screen [&_:is(h2,h3)[id]]:scroll-mt-[var(--os-header-offset,0px)] ${className}`} {...rest}>
        <div className="mx-auto flex w-full items-start justify-center">
          {start && asideColumn}
          <div
            className={`flex min-w-0 w-full flex-col gap-section px-xlarge pb-page pt-giant md:px-xxlarge ${
              fluid ? '' : `max-w-page ${wide ? '2xl:max-w-page-wide' : ''}`
            }`}
          >
            {children}
          </div>
          {!start && asideColumn}
        </div>
      </main>
    );
  }

  return (
    <main ref={ref} className={`min-h-screen ${className}`} {...rest}>
      <div
        className={`mx-auto flex w-full flex-col gap-section px-xlarge pb-page pt-giant md:px-xxlarge ${
          fluid ? '' : `max-w-page ${wide ? '2xl:max-w-page-wide' : ''}`
        }`}
      >
        {children}
      </div>
    </main>
  );
});

export default PageShell;
