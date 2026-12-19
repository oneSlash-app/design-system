'use client';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var _a, _b, _c;
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GripVertical } from 'lucide-react';
import Icon from './icon';
import Navigation from './navigation';
import MenuItem from './menuItem';
import IconButton from './iconButton';
import { nextIndex } from '../internal/menu';
import { ITEM_DRAG_TYPE } from '../internal/reorder';
import { FACE, GRIP, REMEMBER, UNDER, useRowMotion } from '../internal/rowMotion';
// Outside the JSX: TypeScript turns a computed key inside a JSX spread into code that does not parse
var gripMark = (_a = {}, _a[GRIP] = '', _a);
var underMark = (_b = {}, _b[UNDER] = '', _b);
var faceMark = (_c = {}, _c[FACE] = '', _c);
export { moveItem } from '../internal/reorder';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
var defaultReorderLabels = {
    handle: function (label) { return "Reorder ".concat(label); },
    lifted: function (label) { return "".concat(label, " lifted. Use the arrow keys to move it."); },
    moved: function (label, place, total) { return "".concat(label, ", place ").concat(place, " of ").concat(total); },
    dropped: function (label, place, total) { return "".concat(label, " dropped at place ").concat(place, " of ").concat(total); },
    cancelled: function (label) { return "".concat(label, " put back"); },
};
var MOVE_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
// A list of rows beside their detail, moved with the keyboard. The keys are handled on the rows
// only, so arrows typed in a field, or used to scroll the page, never move it.
export default function ItemList(_a) {
    var _b;
    var id = _a.id, items = _a.items, selectedId = _a.selectedId, onSelect = _a.onSelect, ariaLabel = _a["aria-label"], _c = _a.selectOnMove, selectOnMove = _c === void 0 ? 'md' : _c, onReorder = _a.onReorder, reorderLabels = _a.reorderLabels, _d = _a.draggable, draggable = _d === void 0 ? false : _d, rowAction = _a.rowAction;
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
    // Reorder: a lifted row (and the place it came from), what the live region says, the line where a drag would land
    var reorder = onReorder && items.length > 1 ? onReorder : undefined;
    // A label given as undefined keeps its default
    var words = __assign({}, defaultReorderLabels);
    for (var _i = 0, _e = Object.keys(reorderLabels !== null && reorderLabels !== void 0 ? reorderLabels : {}); _i < _e.length; _i++) {
        var key = _e[_i];
        var given = reorderLabels === null || reorderLabels === void 0 ? void 0 : reorderLabels[key];
        if (given)
            words[key] = given;
    }
    var _f = useState(null), lifted = _f[0], setLifted = _f[1];
    var _g = useState(''), said = _g[0], setSaid = _g[1];
    var _h = useState(null), line = _h[0], setLine = _h[1];
    var dragId = useRef(null);
    // A press on the handle drags the row with the pointer, not with the browser's own drag. It is told by the place, because
    // WebKit sends no pointerdown for the press after a drag of its own.
    var fromHandle = function (e) {
        var _a;
        var box = (_a = e.currentTarget.querySelector("[".concat(GRIP, "]"))) === null || _a === void 0 ? void 0 : _a.getBoundingClientRect();
        return !!box && e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
    };
    var _j = useRowMotion({ ids: items.map(function (item) { return item.id; }), onMove: reorder, onAway: rowAction === null || rowAction === void 0 ? void 0 : rowAction.onAction }), rowRef = _j.rowRef, press = _j.press;
    // The row whose button was pressed, to give focus on when the row goes
    var pressed = useRef(null);
    useIsomorphicLayoutEffect(function () {
        var _a;
        var was = pressed.current;
        if (!was || items.some(function (item) { return item.id === was.id; }))
            return;
        pressed.current = null;
        if (Date.now() - was.time > REMEMBER)
            return;
        if (document.activeElement && document.activeElement !== document.body)
            return;
        var next = items[Math.min(was.index, items.length - 1)];
        if (next)
            (_a = document.getElementById("".concat(rowId(next.id), "-action"))) === null || _a === void 0 ? void 0 : _a.focus();
    });
    // A blur with nowhere to go, taken for the user leaving the handle unless a render follows at once (see below)
    var blurred = useRef(null);
    var latest = useRef({ items: items, words: words, lifted: lifted });
    latest.current = { items: items, words: words, lifted: lifted };
    var handleEl = function (itemId) { return document.getElementById("".concat(rowId(itemId), "-reorder")); };
    // A moved row's handle can lose focus while the browser moves it in the page, whenever the consumer applies the new
    // order: at once or later. That blur is followed by a render in the same task, so the render gives the focus back. A blur
    // with no render after it is the user leaving the handle, and drops the row (see onBlur).
    useIsomorphicLayoutEffect(function () {
        var _a;
        var was = blurred.current;
        if (!was)
            return;
        clearTimeout(was.timer);
        blurred.current = null;
        (_a = handleEl(was.id)) === null || _a === void 0 ? void 0 : _a.focus();
    });
    useEffect(function () { return function () { var _a; return clearTimeout((_a = blurred.current) === null || _a === void 0 ? void 0 : _a.timer); }; }, []);
    var lift = function (item, index) {
        setLifted({ id: item.id, start: index });
        setSaid(words.lifted(item.label));
    };
    var drop = function (item, index) {
        setLifted(null);
        setSaid(words.dropped(item.label, index + 1, items.length));
    };
    var onHandleKeyDown = function (item, index) { return function (e) {
        if ((lifted === null || lifted === void 0 ? void 0 : lifted.id) !== item.id || !reorder || e.altKey || e.ctrlKey || e.metaKey)
            return;
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            var to = e.key === 'ArrowUp' ? index - 1 : index + 1;
            if (to < 0 || to >= items.length)
                return;
            reorder(item.id, to);
            setSaid(words.moved(item.label, to + 1, items.length));
        }
        else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            if (index !== lifted.start)
                reorder(item.id, lifted.start);
            setLifted(null);
            setSaid(words.cancelled(item.label));
        }
    }; };
    // Where a drop on this row would land: before it, or after it when the pointer is in its lower half
    var onDragOver = function (item) { return function (e) {
        // Only a row of this list, as it is now: a file, a row of another list, or an id left behind by a row that was
        // dropped elsewhere and removed, shows no line and takes no drop
        if (!dragId.current || !Array.from(e.dataTransfer.types).includes(ITEM_DRAG_TYPE) || !items.some(function (i) { return i.id === dragId.current; }))
            return;
        if (dragId.current === item.id)
            return setLine(null);
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        var box = e.currentTarget.getBoundingClientRect();
        var after = e.clientY > box.top + box.height / 2;
        setLine(function (now) { return ((now === null || now === void 0 ? void 0 : now.id) === item.id && now.after === after ? now : { id: item.id, after: after }); });
    }; };
    var onDrop = function (index) { return function (e) {
        var from = items.findIndex(function (item) { return item.id === dragId.current; });
        if (!reorder || from < 0 || !line)
            return;
        e.preventDefault();
        var slot = index + (line.after ? 1 : 0);
        var to = slot > from ? slot - 1 : slot;
        dragId.current = null;
        setLine(null);
        if (to !== from)
            reorder(items[from].id, to);
    }; };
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
            var menuItem = (<MenuItem id={rowId(item.id)} href={item.href} role="button" label={item.label} secondLabel={item.secondLabel} tag={item.tag} userHandle={item.userHandle} userImgUrl={item.userImgUrl} isSelected={selected} aria-current={selected ? (item.href ? 'page' : true) : undefined} tabIndex={item.id === stop ? 0 : -1}/>);
            var action = rowAction && (
            // The click bubbles up to the row, which would open it
            <div className="flex-shrink-0" onClick={function (e) { return e.stopPropagation(); }}>
            <IconButton id={"".concat(rowId(item.id), "-action")} color="iconOnly" state="enabled" size="small" icon={rowAction.icon} ariaLabel={"".concat(rowAction.label, " ").concat(item.label)} onClick={function () {
                    pressed.current = { id: item.id, index: index, time: Date.now() };
                    press(item.id);
                    rowAction.onAction(item.id);
                }}/>
          </div>);
            var parts = (<>
            {reorder || rowAction ? <div className="min-w-0 flex-1">{menuItem}</div> : menuItem}
            {action}
            {reorder && (
                // The click bubbles up to the row, which would open it; Space and Enter on the handle are clicks too
                <div className="flex-shrink-0 touch-none" {...gripMark} onClick={function (e) { return e.stopPropagation(); }} onKeyDown={onHandleKeyDown(item, index)} onBlur={function (e) {
                        var _a;
                        // Focus that goes to another element is the user leaving: drop now
                        if (e.relatedTarget)
                            return (lifted === null || lifted === void 0 ? void 0 : lifted.id) === item.id ? drop(item, index) : undefined;
                        clearTimeout((_a = blurred.current) === null || _a === void 0 ? void 0 : _a.timer);
                        var timer = setTimeout(function () {
                            blurred.current = null;
                            var _a = latest.current, now = _a.items, w = _a.words, l = _a.lifted;
                            var at = now.findIndex(function (i) { return i.id === item.id; });
                            if (at < 0 || (l === null || l === void 0 ? void 0 : l.id) !== item.id)
                                return;
                            setLifted(function (l) { return ((l === null || l === void 0 ? void 0 : l.id) === item.id ? null : l); });
                            setSaid(w.dropped(item.label, at + 1, now.length));
                        }, 0);
                        blurred.current = { id: item.id, timer: timer };
                    }}>
                <IconButton id={"".concat(rowId(item.id), "-reorder")} color="iconOnly" state={(lifted === null || lifted === void 0 ? void 0 : lifted.id) === item.id ? 'selected' : 'enabled'} size="small" icon={GripVertical} ariaLabel={words.handle(item.label)} aria-pressed={(lifted === null || lifted === void 0 ? void 0 : lifted.id) === item.id} onClick={function (e) {
                        // Safari does not focus a button on a click, and the arrow keys go to the focused handle
                        e.currentTarget.focus();
                        if ((lifted === null || lifted === void 0 ? void 0 : lifted.id) === item.id)
                            drop(item, index);
                        else
                            lift(item, index);
                    }}/>
              </div>)}
          </>);
            return (<div key={item.id} ref={rowRef(item.id)} className={rowAction ? 'relative touch-pan-y touch-pinch-zoom' : reorder ? 'relative flex items-center gap-1' : undefined} draggable={reorder || draggable ? true : undefined} onDragStart={reorder || draggable
                    ? function (e) {
                        if (fromHandle(e))
                            return e.preventDefault();
                        dragId.current = item.id;
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData(ITEM_DRAG_TYPE, item.id);
                    }
                    : undefined} onDragOver={reorder ? onDragOver(item) : undefined} onDragLeave={reorder ? function (e) { if (!e.currentTarget.contains(e.relatedTarget))
                setLine(function (now) { return ((now === null || now === void 0 ? void 0 : now.id) === item.id ? null : now); }); } : undefined} onDrop={reorder ? onDrop(index) : undefined} onDragEnd={reorder ? function () { dragId.current = null; setLine(null); } : undefined} onKeyDown={onKeyDown(index)} onFocus={function () { return (focusedId.current = item.id); }} onBlur={function (e) {
                    // Focus that moves to another element leaves the row; a row removed from the page keeps its mark
                    if (e.relatedTarget)
                        focusedId.current = null;
                }} 
            // Every activation is a click (Enter and Space too) and a link follows it, so it is never a 'keyboard' move
            onClick={function () { return onSelect(item.id, 'pointer'); }}>
            {rowAction ? (<>
                {/* What a swipe uncovers */}
                <div aria-hidden="true" {...underMark} className="pointer-events-none invisible absolute inset-0 flex items-center justify-between rounded-control bg-background-accent200 px-4 text-fg-primary">
                  <Icon icon={rowAction.icon} size="small"/>
                  <Icon icon={rowAction.icon} size="small"/>
                </div>
                <div {...faceMark} className="relative flex items-center gap-1">{parts}</div>
              </>) : parts}
            {reorder && (line === null || line === void 0 ? void 0 : line.id) === item.id && (<span aria-hidden="true" className={"pointer-events-none absolute inset-x-0 h-0.5 bg-fg-primary ".concat(line.after ? 'bottom-0' : 'top-0')}/>)}
          </div>);
        })}
      {reorder && (<div aria-live="polite" aria-atomic="true" className="sr-only">
          {said}
        </div>)}
    </Navigation>);
}
export { ItemList };
