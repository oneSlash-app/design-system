'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import Navigation from './navigation';
import MenuItem from './menuItem';
import { nextIndex } from '../internal/menu';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
var MOVE_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
// A list of rows beside their detail, moved with the keyboard. The keys are handled on the rows
// only, so arrows typed in a field, or used to scroll the page, never move it.
export default function ItemList(_a) {
    var _b;
    var id = _a.id, items = _a.items, selectedId = _a.selectedId, onSelect = _a.onSelect, ariaLabel = _a["aria-label"], _c = _a.selectOnMove, selectOnMove = _c === void 0 ? 'md' : _c;
    var rowId = function (itemId) { return "".concat(id, "-").concat(itemId); };
    // A link row's id is on the content inside its <a>, which is what takes focus
    var rowEl = function (itemId) {
        var _a;
        var el = document.getElementById(rowId(itemId));
        return (_a = el === null || el === void 0 ? void 0 : el.closest('a')) !== null && _a !== void 0 ? _a : el;
    };
    var stop = items.some(function (item) { return item.id === selectedId; }) ? selectedId : (_b = items[0]) === null || _b === void 0 ? void 0 : _b.id;
    // When the open row is removed while it has focus, focus goes to the row now at its place, else the last
    var focusedId = useRef(null);
    var prev = useRef({ items: items, selectedId: selectedId });
    useIsomorphicLayoutEffect(function () {
        var _a;
        var _b = prev.current, before = _b.items, was = _b.selectedId;
        prev.current = { items: items, selectedId: selectedId };
        if (was == null || items.some(function (item) { return item.id === was; }) || focusedId.current !== was)
            return;
        focusedId.current = null;
        var active = document.activeElement;
        if (active && active !== document.body)
            return;
        var at = before.findIndex(function (item) { return item.id === was; });
        var next = items[Math.min(at, items.length - 1)];
        if (next)
            (_a = rowEl(next.id)) === null || _a === void 0 ? void 0 : _a.focus();
    });
    var onKeyDown = function (index) { return function (e) {
        var _a;
        var row = rowEl(items[index].id);
        if (!row || e.target !== row || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey)
            return;
        if (e.key === ' ') {
            // A link does not click itself on Space, so click it here. A button row's MenuItem clicks itself and calls
            // preventDefault first, so the defaultPrevented check above keeps it from clicking twice.
            e.preventDefault();
            row.click();
            return;
        }
        var count = items.length;
        var to = e.key === 'ArrowDown' ? Math.min(index + 1, count - 1)
            : e.key === 'ArrowUp' ? Math.max(index - 1, 0)
                : nextIndex({ key: e.key, current: index, count: count, labels: items.map(function (item) { return item.label; }) });
        if (!MOVE_KEYS.includes(e.key) && to === index)
            return;
        e.preventDefault();
        if (to === index)
            return;
        (_a = rowEl(items[to].id)) === null || _a === void 0 ? void 0 : _a.focus();
        var select = selectOnMove === 'md' ? window.matchMedia('(min-width: 768px)').matches : selectOnMove;
        if (select)
            onSelect(items[to].id, 'keyboard');
    }; };
    return (<Navigation aria-label={ariaLabel}>
      {items.map(function (item, index) {
            var selected = item.id === selectedId;
            return (<div key={item.id} onKeyDown={onKeyDown(index)} onFocus={function () { return (focusedId.current = item.id); }} onBlur={function (e) {
                    // Focus that moves to another element leaves the row; a row removed from the page keeps its mark
                    if (e.relatedTarget)
                        focusedId.current = null;
                }} 
            // Every activation is a click (Enter and Space too) and a link follows it, so it is never a 'keyboard' move
            onClick={function () { return onSelect(item.id, 'pointer'); }}>
            <MenuItem id={rowId(item.id)} href={item.href} role="button" label={item.label} secondLabel={item.secondLabel} tag={item.tag} userHandle={item.userHandle} userImgUrl={item.userImgUrl} isSelected={selected} aria-current={selected ? (item.href ? 'page' : true) : undefined} tabIndex={item.id === stop ? 0 : -1}/>
          </div>);
        })}
    </Navigation>);
}
export { ItemList };
