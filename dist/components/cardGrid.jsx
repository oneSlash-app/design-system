'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { spanFor } from '../internal/masonry';
import Icon from './icon';
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
var gridColumns = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };
// A flow's arrow sits in the gap after its card: under it in a column, beside it from lg, where the row starts
var flowArrow = 'pointer-events-none absolute inset-x-0 top-full flex h-xlarge items-center justify-center lg:inset-x-auto lg:inset-y-0 lg:left-full lg:h-auto lg:w-xlarge';
// The small row the masonry cards span, in px
var ROW_UNIT = 8;
// Joins the class names that are set, so no stray spaces reach the markup
var cx = function () {
    var parts = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        parts[_i] = arguments[_i];
    }
    return parts.filter(Boolean).join(' ');
};
export default function CardGrid(_a) {
    var _b = _a.columns, columns = _b === void 0 ? 3 : _b, _c = _a.ruled, ruled = _c === void 0 ? false : _c, _d = _a.arrangement, arrangement = _d === void 0 ? 'grid' : _d, children = _a.children, _e = _a.as, as = _e === void 0 ? 'ul' : _e, _f = _a.className, className = _f === void 0 ? '' : _f;
    var listRef = useRef(null);
    var masonry = arrangement === 'masonry';
    var flow = arrangement === 'flow';
    var lines = ruled && arrangement === 'grid';
    var cards = React.Children.toArray(children);
    var across = Math.min(4, Math.max(2, cards.length));
    // Changes when a card comes in or goes out, even when the number of cards stays the same
    var cardKeys = cards.map(function (card) { return (React.isValidElement(card) ? String(card.key) : ''); }).join('|');
    // Masonry: the server sends a plain grid, so nothing overlaps without a script. Here each card spans as many small rows as its
    // height needs. The row gap moves into the span, so cards in a column sit 24px to 31px apart, not 24px to 55px.
    useIsomorphicLayoutEffect(function () {
        var _a;
        var list = listRef.current;
        if (!masonry || !list || typeof ResizeObserver === 'undefined')
            return;
        var items = Array.from(list.children);
        var live = true;
        var measure = function () {
            if (!live)
                return;
            // The gap the classes set, read on each measure (a class may change it at a breakpoint) with the inline gap taken away
            list.style.removeProperty('row-gap');
            var gap = parseFloat(getComputedStyle(list).rowGap) || 0;
            // Read every height first, then write, so the browser lays out once
            var heights = items.map(function (item) { return item.getBoundingClientRect().height; });
            list.style.gridAutoRows = "".concat(ROW_UNIT, "px");
            list.style.rowGap = '0px';
            items.forEach(function (item, i) {
                item.style.gridRowEnd = "span ".concat(spanFor(heights[i] + gap, ROW_UNIT, 0));
            });
        };
        measure();
        // A late picture, a new font or a narrower window changes a card's height
        (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(measure);
        var observer = new ResizeObserver(measure);
        items.forEach(function (item) { return observer.observe(item); });
        return function () {
            live = false;
            observer.disconnect();
            list.style.removeProperty('grid-auto-rows');
            list.style.removeProperty('row-gap');
            items.forEach(function (item) { return item.style.removeProperty('grid-row-end'); });
        };
    }, [masonry, as, cardKeys]);
    var listClass = cx('grid', masonry ? 'grid-cols-2 items-start' : flow ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2', gridColumns[flow ? across : columns], 
    // A flow's gap is wide enough for its arrows
    masonry ? 'gap-x-large gap-y-xlarge' : flow ? 'gap-xlarge' : !lines && 'gap-large', 
    // Each cell draws the line on its top and left; the list hides the ones on its outer edge
    lines && '[clip-path:inset(1px_0_0_1px)]', className);
    // In the grid arrangement the item is a grid of one cell, so the card fills the row's height and words at the foot line up.
    // A masonry card keeps its own height.
    var itemClass = cx(flow && 'relative', 'min-w-0', !masonry && 'grid', lines && 'border-l border-t border-misc-divider p-large');
    var Item = as === 'ul' ? 'li' : 'div';
    var List = as;
    return (<List ref={listRef} className={listClass}>
      {cards.map(function (card, i) { return (<Item key={React.isValidElement(card) && card.key != null ? card.key : i} className={itemClass}>
          {card}
          {flow && i < cards.length - 1 && (
            // At the end of a full row there is no next card beside it, so that arrow shows only in the column
            <span aria-hidden="true" className={cx(flowArrow, (i + 1) % across === 0 && 'lg:hidden')}>
              <Icon icon={ArrowDown} size="small" color="secondary" className="lg:hidden"/>
              <Icon icon={ArrowRight} size="small" color="secondary" className="hidden lg:block"/>
            </span>)}
        </Item>); })}
    </List>);
}
export { CardGrid };
