'use client';
import React, { useId } from 'react';
import Link from './link';
import { SiteBrandLink } from '../internal/siteBrand';
import { RollText } from '../internal/rollText';
// Written out whole so Tailwind finds them
var columnCount = ['md:grid-cols-1', 'md:grid-cols-1', 'md:grid-cols-2', 'md:grid-cols-3', 'md:grid-cols-4'];
var FooterLink = function (_a) {
    var link = _a.link, roll = _a.roll;
    return (<Link href={link.href} size="body2" openInNewTab={link.external} announceNewTab={link.external} className={roll ? 'group/roll' : undefined}>
    {roll ? <RollText text={link.label}/> : link.label}
  </Link>);
};
/** A site's footer: the brand, a `<nav aria-label="Footer">` of linked columns and a row of links, and a legal line */
export default function SiteFooter(_a) {
    var brand = _a.brand, columns = _a.columns, links = _a.links, legal = _a.legal, closing = _a.closing, largeLogo = _a.largeLogo, brandBeside = _a.brandBeside, _b = _a.linkMotion, linkMotion = _b === void 0 ? 'none' : _b, badge = _a.badge;
    var hasNav = !!(columns === null || columns === void 0 ? void 0 : columns.length) || !!(links === null || links === void 0 ? void 0 : links.length);
    var roll = linkMotion === 'roll';
    var brandLink = brand && (badge ? (<div className="flex items-center gap-3">
      <SiteBrandLink brand={brand}/>
      {badge}
    </div>) : (<SiteBrandLink brand={brand}/>));
    var legalLine = legal && <p className="m-0 text-caption text-fg-secondary">{legal}</p>;
    var nav = hasNav && (<nav aria-label="Footer" className="flex flex-col gap-xlarge">
      {!!(columns === null || columns === void 0 ? void 0 : columns.length) && (<div className={"grid grid-cols-2 gap-x-4 gap-y-xlarge ".concat(columnCount[Math.min(columns.length, 4)])}>
          {columns.map(function (column) { return (<FooterColumn key={column.title} column={column} roll={roll}/>); })}
        </div>)}
      {!!(links === null || links === void 0 ? void 0 : links.length) && (<ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0">
          {links.map(function (link) { return (<li key={link.href + link.label}>
              <FooterLink link={link} roll={roll}/>
            </li>); })}
        </ul>)}
    </nav>);
    // The two-column grid needs both a brand-or-legal column and a nav; otherwise the stacked layout, with no empty cell
    var beside = !!brandBeside && !!(brandLink || legalLine) && !!nav;
    var largeName = largeLogo && brand && (<p aria-hidden="true" className="m-0 text-fg-primary font-semibold leading-none tracking-tight text-[clamp(4rem,18vw,14rem)] [overflow-wrap:anywhere]">
      {brand.name}
    </p>);
    // Three slots, always, so the ids React makes for the column titles stay as they were in 2.38.0
    var first = beside ? closing : closing ? <>{closing}{brandLink}</> : brandLink;
    var middle = beside ? (<div className="grid grid-cols-1 gap-xlarge md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div className="flex min-w-0 flex-col gap-xlarge">
        {brandLink}
        {legalLine}
      </div>
      {nav}
    </div>) : (nav);
    var last = largeName ? <>{!beside && legalLine}{largeName}</> : beside ? null : legalLine;
    return (<footer className="border-t border-misc-divider bg-background-default">
      <div className="mx-auto flex w-full max-w-page-wide flex-col gap-xlarge px-xlarge py-xxlarge md:px-xxlarge">
        {first}
        {middle}
        {last}
      </div>
    </footer>);
}
function FooterColumn(_a) {
    var column = _a.column, roll = _a.roll;
    var titleId = useId();
    return (<div className="flex min-w-0 flex-col gap-2">
      <p id={titleId} className="m-0 text-subtitle2 text-fg-primary">
        {column.title}
      </p>
      <ul aria-labelledby={titleId} className="m-0 flex list-none flex-col gap-2 p-0">
        {column.links.map(function (link) { return (<li key={link.href + link.label}>
            <FooterLink link={link} roll={roll}/>
          </li>); })}
      </ul>
    </div>);
}
export { SiteFooter };
