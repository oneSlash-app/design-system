'use client';
import React from 'react';
import NextLink from 'next/link';
import { focusRing } from './sharedStyles';
var listClass = {
    wrap: 'flex flex-wrap items-center gap-x-xxlarge gap-y-large',
    boxed: 'grid grid-cols-2 gap-large sm:grid-cols-4',
    // Each cell draws the line on its top and left; the list hides the ones on its outer edge
    ruled: 'grid grid-cols-3 [clip-path:inset(1px_0_0_1px)] sm:grid-flow-col sm:auto-cols-fr sm:grid-cols-none',
};
var itemClass = {
    wrap: 'flex min-w-0 items-center gap-medium',
    boxed: 'flex aspect-square min-w-0 flex-col items-center justify-center gap-medium rounded-container bg-background-panel p-large text-center',
    ruled: 'flex h-full min-w-0 flex-col items-center justify-center gap-medium border-l border-t border-misc-divider p-medium sm:p-large text-center',
};
// The ruled list clips its outer hairlines, which would cut a ring drawn outside the item. The ring there is drawn inside it.
var focusRingInside = 'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-fg-primary';
var isWebAddress = function (href) { return /^https?:\/\//i.test(href); };
// Logos of the people who use the product. The name is the text; the logo is a picture of it.
export default function LogoRow(_a) {
    var items = _a.items, _b = _a.layout, layout = _b === void 0 ? 'wrap' : _b, _c = _a.className, className = _c === void 0 ? '' : _c;
    return (<ul className={"".concat(listClass[layout], " ").concat(className).trim()}>
      {items.map(function (item) {
            var content = (<>
            <span aria-hidden="true" className="flex shrink-0 items-center justify-center text-fg-primary">
              {item.logo}
            </span>
            <span className="min-w-0 max-w-full break-words text-subtitle2 text-fg-secondary">{item.name}</span>
          </>);
            // A linked item keeps the layout's own classes and adds the focus ring
            var classes = "".concat(itemClass[layout]).concat(item.href ? " ".concat(layout === 'ruled' ? focusRingInside : focusRing) : '');
            return (<li key={item.name} className="min-w-0">
            {!item.href ? (<div className={classes}>{content}</div>) : isWebAddress(item.href) ? (<a href={item.href} target="_blank" rel="noopener noreferrer" className={classes}>
                {content}
                <span className="sr-only">, opens in a new tab</span>
              </a>) : (<NextLink href={item.href} className={classes}>
                {content}
              </NextLink>)}
          </li>);
        })}
    </ul>);
}
export { LogoRow };
