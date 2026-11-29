'use client';
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import React, { useEffect, useMemo, useRef, useState } from 'react';
import TextField from './textField';
import { focusRing, stateTransition } from './sharedStyles';
import { emojiGroups, quickEmoji, searchEmoji } from '../internal/emoji';
export { emojiGroups, quickEmoji };
var COLUMNS = 8;
// Where an arrow key moves from cell `index`, given each section's size. Left and Right step one cell in
// reading order; Up and Down step a row in the same column, into the next or previous section at its edge,
// and to the last emoji of a short row. 'field' is the search field, above the first row.
function move(sizes, index, key) {
    var total = sizes.reduce(function (a, b) { return a + b; }, 0);
    var starts = sizes.map(function (_, s) { return sizes.slice(0, s).reduce(function (a, b) { return a + b; }, 0); });
    var s = 0;
    while (index >= starts[s] + sizes[s])
        s++;
    var i = index - starts[s];
    var col = i % COLUMNS;
    if (key === 'ArrowLeft')
        return Math.max(index - 1, 0);
    if (key === 'ArrowRight')
        return Math.min(index + 1, total - 1);
    if (key === 'Home')
        return 0;
    if (key === 'End')
        return total - 1;
    if (key === 'ArrowDown') {
        if (Math.floor(i / COLUMNS) < Math.floor((sizes[s] - 1) / COLUMNS))
            return starts[s] + Math.min(i + COLUMNS, sizes[s] - 1);
        if (s + 1 < sizes.length)
            return starts[s + 1] + Math.min(col, sizes[s + 1] - 1);
        return index;
    }
    // ArrowUp
    if (i >= COLUMNS)
        return index - COLUMNS;
    if (s === 0)
        return 'field';
    var lastRow = Math.floor((sizes[s - 1] - 1) / COLUMNS) * COLUMNS;
    return starts[s - 1] + Math.min(lastRow + col, sizes[s - 1] - 1);
}
// A search field over a grid of emoji in groups, eight to a row. ArrowDown from the field enters the grid;
// in the grid the arrows move in two directions, Home and End go to the first and last emoji, and Enter or
// Space picks. The field and one emoji are the only tab stops: Tab from the field and Shift+Tab from the grid
// move between them and stay inside a `returnFocus` Popover. Escape is left to the Popover around it.
export default function EmojiPicker(_a) {
    var id = _a.id, onPick = _a.onPick, selected = _a.selected, _b = _a.groups, groups = _b === void 0 ? emojiGroups : _b, _c = _a.frequent, frequent = _c === void 0 ? quickEmoji : _c, _d = _a["aria-label"], ariaLabel = _d === void 0 ? 'Emoji' : _d;
    var _e = useState(''), query = _e[0], setQuery = _e[1];
    var _f = useState(0), active = _f[0], setActive = _f[1];
    var scroller = useRef(null);
    var searchId = "".concat(id, "-search");
    // Focus the field when the picker opens. The Popover may not be positioned yet, so the page must not scroll.
    useEffect(function () {
        var _a;
        (_a = document.getElementById(searchId)) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true });
    }, [searchId]);
    var count = useMemo(function () { return searchEmoji(groups, '').length; }, [groups]);
    var searching = query.trim() !== '';
    var results = searching ? searchEmoji(groups, query) : [];
    var sections = (searching
        ? [{ id: 'results', label: 'Results', emojis: results }]
        : __spreadArray([{ id: 'frequent', label: 'Frequently used', emojis: frequent }], groups, true)).filter(function (s) { return s.emojis.length > 0; });
    var sizes = sections.map(function (s) { return s.emojis.length; });
    var total = sizes.reduce(function (a, b) { return a + b; }, 0);
    var stop = Math.min(active, Math.max(total - 1, 0));
    var status = searching
        ? results.length > 0 ? "".concat(results.length, " emoji") : "No emoji match \"".concat(query.trim(), "\"")
        : "".concat(count, " emoji");
    // Focus a cell without scrolling the page, then scroll only the grid so the cell (and, in a first row,
    // its group's heading) shows
    var focusCell = function (index) {
        setActive(index);
        var box = scroller.current;
        var cell = box === null || box === void 0 ? void 0 : box.querySelectorAll('button')[index];
        if (!box || !cell)
            return;
        cell.focus({ preventScroll: true });
        var row = cell.parentElement;
        var inFirstRow = row ? Array.prototype.indexOf.call(row.children, cell) < COLUMNS : false;
        var group = inFirstRow ? cell.closest('[role="group"]') : null;
        var top = (group !== null && group !== void 0 ? group : cell).getBoundingClientRect().top;
        var bottom = cell.getBoundingClientRect().bottom;
        var view = box.getBoundingClientRect();
        if (top < view.top)
            box.scrollTop -= view.top - top;
        else if (bottom > view.bottom)
            box.scrollTop += bottom - view.bottom;
    };
    // ArrowDown goes to the first emoji, Tab to the one that holds the tab stop. Tab stops here so a
    // `returnFocus` Popover does not take it as leaving; Shift+Tab is left to the Popover.
    var onFieldKeyDown = function (e) {
        if (total === 0 || e.altKey || e.ctrlKey || e.metaKey)
            return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            focusCell(0);
        }
        else if (e.key === 'Tab' && !e.shiftKey) {
            e.preventDefault();
            e.stopPropagation();
            focusCell(stop);
        }
    };
    var onGridKeyDown = function (e) {
        var _a, _b;
        if (!(e.target instanceof HTMLButtonElement) || e.altKey || e.ctrlKey || e.metaKey)
            return;
        // Shift+Tab goes back to the field; Tab from the grid is left to the Popover
        if (e.key === 'Tab' && e.shiftKey) {
            e.preventDefault();
            e.stopPropagation();
            (_a = document.getElementById(searchId)) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true });
            return;
        }
        if (e.shiftKey)
            return;
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key))
            return;
        e.preventDefault();
        var next = move(sizes, stop, e.key);
        if (next === 'field')
            (_b = document.getElementById(searchId)) === null || _b === void 0 ? void 0 : _b.focus({ preventScroll: true });
        else
            focusCell(next);
    };
    var flat = 0;
    return (<div id={id} role="group" aria-label={ariaLabel} className="flex flex-col gap-small w-fit">
      <TextField id={searchId} type="search" size="small" aria-label="Search emoji" aria-describedby={"".concat(id, "-status")} placeholder="Search emoji" value={query} onChange={function (e) {
            setQuery(e.target.value);
            setActive(0);
        }} onKeyDown={onFieldKeyDown}/>
      <p id={"".concat(id, "-status")} role="status" aria-live="polite" className="px-1 text-caption text-fg-primary">{status}</p>
      {total > 0 && (<div ref={scroller} className="max-h-72 overflow-y-auto" style={{ scrollbarWidth: 'thin' }} onKeyDown={onGridKeyDown}>
          {sections.map(function (section) {
                var headingId = "".concat(id, "-group-").concat(section.id);
                return (<div key={section.id} role="group" aria-labelledby={headingId}>
                <h3 id={headingId} className="px-1 py-1 text-caption text-fg-primary">{section.label}</h3>
                <div className="grid grid-cols-8 w-80">
                  {section.emojis.map(function (emoji) {
                        var _a;
                        var index = flat++;
                        var on = (_a = selected === null || selected === void 0 ? void 0 : selected.includes(emoji.char)) !== null && _a !== void 0 ? _a : false;
                        return (<button key={emoji.char} type="button" tabIndex={index === stop ? 0 : -1} aria-label={emoji.name} aria-pressed={selected ? on : undefined} className={"w-10 h-10 flex items-center justify-center rounded-control cursor-pointer ".concat(on ? 'bg-background-accent200' : 'hover:bg-background-accent100', " ").concat(stateTransition, " ").concat(focusRing)} onFocus={function () { return setActive(index); }} onClick={function () { return onPick(emoji); }}>
                        <span aria-hidden="true" className="text-h5 leading-none">{emoji.char}</span>
                      </button>);
                    })}
                </div>
              </div>);
            })}
        </div>)}
    </div>);
}
