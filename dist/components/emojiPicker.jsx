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
import React, { useEffect, useRef, useState } from 'react';
import TextField from './textField';
import { focusRing, stateTransition } from './sharedStyles';
import { emojiGroups, quickEmoji, searchEmoji } from '../internal/emoji';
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
// Space picks. The field and one emoji are the only tab stops. Escape is left to the Popover around it.
export default function EmojiPicker(_a) {
    var id = _a.id, onPick = _a.onPick, _b = _a.selected, selected = _b === void 0 ? [] : _b, _c = _a.groups, groups = _c === void 0 ? emojiGroups : _c, _d = _a.frequent, frequent = _d === void 0 ? quickEmoji : _d, _e = _a["aria-label"], ariaLabel = _e === void 0 ? 'Emoji' : _e;
    var _f = useState(''), query = _f[0], setQuery = _f[1];
    var _g = useState(0), active = _g[0], setActive = _g[1];
    var scroller = useRef(null);
    var searchId = "".concat(id, "-search");
    // Focus the field when the picker opens. The Popover may not be positioned yet, so the page must not scroll.
    useEffect(function () {
        var _a;
        (_a = document.getElementById(searchId)) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true });
    }, [searchId]);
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
        : "".concat(searchEmoji(groups, '').length, " emoji");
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
    var onFieldKeyDown = function (e) {
        if (e.key !== 'ArrowDown' || total === 0 || e.altKey || e.ctrlKey || e.metaKey)
            return;
        e.preventDefault();
        focusCell(0);
    };
    var onGridKeyDown = function (e) {
        var _a;
        if (!(e.target instanceof HTMLButtonElement) || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
            return;
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key))
            return;
        e.preventDefault();
        var next = move(sizes, stop, e.key);
        if (next === 'field')
            (_a = document.getElementById(searchId)) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true });
        else
            focusCell(next);
    };
    var flat = 0;
    return (<div id={id} role="group" aria-label={ariaLabel} className="flex flex-col gap-small w-fit">
      <TextField id={searchId} type="search" size="small" aria-label="Search emoji" placeholder="Search emoji" value={query} onChange={function (e) {
            setQuery(e.target.value);
            setActive(0);
        }} onKeyDown={onFieldKeyDown}/>
      <p id={"".concat(id, "-status")} role="status" aria-live="polite" className="px-1 text-caption text-fg-primary">{status}</p>
      {total > 0 && (<div ref={scroller} className="max-h-72 overflow-y-auto" onKeyDown={onGridKeyDown}>
          {sections.map(function (section) {
                var headingId = "".concat(id, "-group-").concat(section.id);
                return (<div key={section.id} role="group" aria-labelledby={headingId}>
                <h3 id={headingId} className="px-1 py-1 text-caption text-fg-primary">{section.label}</h3>
                <div className="grid grid-cols-8 w-80">
                  {section.emojis.map(function (emoji) {
                        var index = flat++;
                        var on = selected.includes(emoji.char);
                        return (<button key={emoji.char} type="button" tabIndex={index === stop ? 0 : -1} aria-label={emoji.name} aria-pressed={on || undefined} className={"w-10 h-10 flex items-center justify-center rounded-control ".concat(on ? 'bg-background-accent200' : 'hover:bg-background-accent100', " ").concat(stateTransition, " ").concat(focusRing)} onFocus={function () { return setActive(index); }} onClick={function () { return onPick(emoji); }}>
                        <span aria-hidden="true" className="text-h5 leading-none">{emoji.char}</span>
                      </button>);
                    })}
                </div>
              </div>);
            })}
        </div>)}
    </div>);
}
