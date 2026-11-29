'use client';
import React, { useId } from 'react';
import Link from './link';
import { SiteBrandLink } from '../internal/siteBrand';
// Written out whole so Tailwind finds them
var columnCount = ['md:grid-cols-1', 'md:grid-cols-1', 'md:grid-cols-2', 'md:grid-cols-3', 'md:grid-cols-4'];
var FooterLink = function (_a) {
    var link = _a.link;
    return (<Link href={link.href} size="body2" openInNewTab={link.external} announceNewTab={link.external}>
    {link.label}
  </Link>);
};
/** A site's footer: the brand, a `<nav aria-label="Footer">` of linked columns and a row of links, and a legal line */
export default function SiteFooter(_a) {
    var brand = _a.brand, columns = _a.columns, links = _a.links, legal = _a.legal;
    var hasNav = !!(columns === null || columns === void 0 ? void 0 : columns.length) || !!(links === null || links === void 0 ? void 0 : links.length);
    return (<footer className="border-t border-misc-divider bg-background-default">
      <div className="mx-auto flex w-full max-w-page-wide flex-col gap-xlarge px-xlarge py-xxlarge md:px-xxlarge">
        {brand && <SiteBrandLink brand={brand}/>}
        {hasNav && (<nav aria-label="Footer" className="flex flex-col gap-xlarge">
            {!!(columns === null || columns === void 0 ? void 0 : columns.length) && (<div className={"grid grid-cols-2 gap-x-4 gap-y-xlarge ".concat(columnCount[Math.min(columns.length, 4)])}>
                {columns.map(function (column) { return (<FooterColumn key={column.title} column={column}/>); })}
              </div>)}
            {!!(links === null || links === void 0 ? void 0 : links.length) && (<ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0">
                {links.map(function (link) { return (<li key={link.href + link.label}>
                    <FooterLink link={link}/>
                  </li>); })}
              </ul>)}
          </nav>)}
        {legal && <p className="m-0 text-caption text-fg-secondary">{legal}</p>}
      </div>
    </footer>);
}
function FooterColumn(_a) {
    var column = _a.column;
    var titleId = useId();
    return (<div className="flex min-w-0 flex-col gap-2">
      <p id={titleId} className="m-0 text-subtitle2 text-fg-primary">
        {column.title}
      </p>
      <ul aria-labelledby={titleId} className="m-0 flex list-none flex-col gap-2 p-0">
        {column.links.map(function (link) { return (<li key={link.href + link.label}>
            <FooterLink link={link}/>
          </li>); })}
      </ul>
    </div>);
}
export { SiteFooter };
