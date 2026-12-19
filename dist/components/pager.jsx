'use client';
import React, { useRef, useState } from 'react';
import { formatCount } from './formatNumber';
import { usePages } from '../internal/pages';
/**
 * Things side by side: projects, months, steps, records. A page follows a finger or a pen, and slides when `index` changes.
 * It draws no buttons: put Previous and Next outside it, so they stay still and keep focus. Give a box in a page that scrolls
 * up and down the class `touch-pan-y`, or a swipe that starts on it does nothing.
 */
export default function Pager({ index, onIndexChange, count, getLabel, renderPage }) {
    const view = useRef(null);
    const pages = useRef(new Map());
    const [beside, setBeside] = useState(null);
    // The page that leaves stays until it is out
    const [last, setLast] = useState(index);
    if (last !== index) {
        setLast(index);
        setBeside(last < count ? last : null);
    }
    usePages({ index, count, view: () => view.current, page: (i) => pages.current.get(i) ?? null, show: setBeside, onStep: onIndexChange });
    const drawn = beside === null || beside === index || beside >= count ? [index] : [index, beside].sort((a, b) => a - b);
    return (<div>
      <div ref={view} className="touch-pan-y touch-pinch-zoom">
        {drawn.map((i) => (<div key={i} ref={(el) => {
                if (el)
                    pages.current.set(i, el);
                else
                    pages.current.delete(i);
            }} tabIndex={-1} className="outline-none">
            {renderPage(i)}
          </div>))}
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">{`${getLabel(index)}, ${formatCount(index + 1)} of ${formatCount(count)}`}</span>
    </div>);
}
export { Pager };
