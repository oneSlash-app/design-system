var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
import React from 'react';
// The frame of a page: the column, its side space, and the space between sections.
// Anything else given (data-* attributes, an id) goes to the <main>. So does a ref, so a page can move focus there (with tabIndex -1).
var PageShell = React.forwardRef(function PageShell(_a, ref) {
    var children = _a.children, _b = _a.wide, wide = _b === void 0 ? false : _b, _c = _a.fluid, fluid = _c === void 0 ? false : _c, aside = _a.aside, _d = _a.sections, sections = _d === void 0 ? false : _d, _e = _a.className, className = _e === void 0 ? '' : _e, rest = __rest(_a, ["children", "wide", "fluid", "aside", "sections", "className"]);
    if (sections) {
        return (<main ref={ref} className={"min-h-screen ".concat(className)} {...rest}>
        {children}
      </main>);
    }
    if (aside) {
        // The page column and the aside sit side by side from xl, centered together
        return (<main ref={ref} className={"min-h-screen [&_:is(h2,h3)[id]]:scroll-mt-[var(--os-header-offset,0px)] ".concat(className)} {...rest}>
        <div className="mx-auto flex w-full items-start justify-center">
          <div className={"flex min-w-0 w-full flex-col gap-section px-xlarge pb-page pt-giant md:px-xxlarge ".concat(fluid ? '' : "max-w-page ".concat(wide ? '2xl:max-w-page-wide' : ''))}>
            {children}
          </div>
          <div className="sticky top-[calc(var(--os-header-offset,0px)+1.5rem)] mr-xxlarge mt-giant hidden max-h-[calc(100dvh-var(--os-header-offset,0px)-3rem)] w-[220px] shrink-0 overflow-y-auto xl:block">
            {aside}
          </div>
        </div>
      </main>);
    }
    return (<main ref={ref} className={"min-h-screen ".concat(className)} {...rest}>
      <div className={"mx-auto flex w-full flex-col gap-section px-xlarge pb-page pt-giant md:px-xxlarge ".concat(fluid ? '' : "max-w-page ".concat(wide ? '2xl:max-w-page-wide' : ''))}>
        {children}
      </div>
    </main>);
});
export default PageShell;
