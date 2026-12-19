import React from 'react';
// The frame of a page: the column, its side space, and the space between sections.
// Anything else given (data-* attributes, an id) goes to the <main>. So does a ref, so a page can move focus there (with tabIndex -1).
const PageShell = React.forwardRef(function PageShell({ children, wide = false, fluid = false, aside, asideSide = 'end', sections = false, className = '', ...rest }, ref) {
    if (sections) {
        return (<main ref={ref} className={`min-h-screen ${className}`} {...rest}>
        {children}
      </main>);
    }
    if (aside) {
        // The page column and the aside sit side by side from xl, centered together. The aside is on the right, or on the left with asideSide="start",
        // where a long word, such as one typed in a filter, wraps inside the 220px
        const start = asideSide === 'start';
        const asideColumn = (<div className={`sticky top-[calc(var(--os-header-offset,0px)+1.5rem)] ${start ? 'ml-xxlarge break-words' : 'mr-xxlarge'} mt-giant hidden max-h-[calc(100dvh-var(--os-header-offset,0px)-3rem)] w-[220px] shrink-0 overflow-y-auto xl:block`}>
        {aside}
      </div>);
        return (<main ref={ref} className={`min-h-screen [&_:is(h2,h3)[id]]:scroll-mt-[var(--os-header-offset,0px)] ${className}`} {...rest}>
        <div className="mx-auto flex w-full items-start justify-center">
          {start && asideColumn}
          <div className={`flex min-w-0 w-full flex-col gap-section px-xlarge pb-page pt-giant md:px-xxlarge ${fluid ? '' : `max-w-page ${wide ? '2xl:max-w-page-wide' : ''}`}`}>
            {children}
          </div>
          {!start && asideColumn}
        </div>
      </main>);
    }
    return (<main ref={ref} className={`min-h-screen ${className}`} {...rest}>
      <div className={`mx-auto flex w-full flex-col gap-section px-xlarge pb-page pt-giant md:px-xxlarge ${fluid ? '' : `max-w-page ${wide ? '2xl:max-w-page-wide' : ''}`}`}>
        {children}
      </div>
    </main>);
});
export default PageShell;
