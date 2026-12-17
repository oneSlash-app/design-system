import React from 'react';
import { RiseLines } from '../internal/riseLines';
import { Pill } from '../internal/pill';
// The id a section heading carries, made from its own text, so every section
// has a link (/about#design-philosophy) without each page naming one.
// Built at run time: the tsconfig targets ES5, which has no \p{...} in a literal.
var NOT_A_LETTER_OR_NUMBER = new RegExp('[^\\p{L}\\p{N}]+', 'gu');
export function headingId(text) {
    var id = text
        .toLowerCase()
        .replace(NOT_A_LETTER_OR_NUMBER, '-')
        .replace(/^-|-$/g, '');
    return id || undefined;
}
// Full class names so Tailwind sees them
var roots = {
    stacked: 'flex max-w-measure-statement flex-col gap-large',
    beside: 'grid gap-large md:grid-cols-12 md:gap-xxlarge',
    centered: 'mx-auto flex max-w-measure-statement flex-col items-center gap-large text-center',
};
// The name sticks below the header (--os-header-offset, set by SiteHeader) plus 2rem
var stickyName = 'md:sticky md:top-[calc(var(--os-header-offset,0px)+2rem)]';
export default function SectionIntro(_a) {
    var name = _a.name, statement = _a.statement, quiet = _a.quiet, children = _a.children, id = _a.id, _b = _a.layout, layout = _b === void 0 ? 'stacked' : _b, _c = _a.nameStyle, nameStyle = _c === void 0 ? 'plain' : _c, _d = _a.titleMotion, titleMotion = _d === void 0 ? 'none' : _d;
    var beside = layout === 'beside';
    var heading = (<h2 id={id !== null && id !== void 0 ? id : headingId(name)} className={"scroll-mt-giant text-body2 font-normal text-fg-secondary".concat(beside ? " ".concat(stickyName) : '')}>
      {nameStyle === 'pill' ? <Pill>{name}</Pill> : name}
    </h2>);
    var words = (statement || quiet) && (<p className="text-h4 text-fg-primary md:text-h3">
      {statement && <RiseLines lines={statement} motion={titleMotion}/>}
      {quiet && <span className="block text-fg-secondary">{quiet}</span>}
    </p>);
    if (beside) {
        return (<div className={roots.beside}>
        <div className="md:col-span-3">{heading}</div>
        <div className="flex flex-col gap-large md:col-span-9">
          {words}
          {children}
        </div>
      </div>);
    }
    return (<div className={roots[layout]}>
      {heading}
      {words}
      {children}
    </div>);
}
