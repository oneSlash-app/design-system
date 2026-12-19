'use client';
import React, { useRef, useState } from 'react';
import { formatCount } from './formatNumber';
import { usePages } from '../internal/pages';
/**
 * Things side by side: projects, months, steps, records. A page follows a finger or a pen, and slides when `index` changes.
 * It draws no buttons: put Previous and Next outside it, so they stay still and keep focus. Give a box in a page that scrolls
 * up and down the class `touch-pan-y`, or a swipe that starts on it does nothing.
 */
export default function Pager(_a) {
    var index = _a.index, onIndexChange = _a.onIndexChange, count = _a.count, getLabel = _a.getLabel, renderPage = _a.renderPage;
    var view = useRef(null);
    var pages = useRef(new Map());
    var _b = useState(null), beside = _b[0], setBeside = _b[1];
    // The page that leaves stays until it is out
    var _c = useState(index), last = _c[0], setLast = _c[1];
    if (last !== index) {
        setLast(index);
        setBeside(last < count ? last : null);
    }
    usePages({ index: index, count: count, view: function () { return view.current; }, page: function (i) { var _a; return (_a = pages.current.get(i)) !== null && _a !== void 0 ? _a : null; }, show: setBeside, onStep: onIndexChange });
    var drawn = beside === null || beside === index || beside >= count ? [index] : [index, beside].sort(function (a, b) { return a - b; });
    return (<div>
      <div ref={view} className="touch-pan-y touch-pinch-zoom">
        {drawn.map(function (i) { return (<div key={i} ref={function (el) {
                if (el)
                    pages.current.set(i, el);
                else
                    pages.current.delete(i);
            }} tabIndex={-1} className="outline-none">
            {renderPage(i)}
          </div>); })}
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">{"".concat(getLabel(index), ", ").concat(formatCount(index + 1), " of ").concat(formatCount(count))}</span>
    </div>);
}
export { Pager };
