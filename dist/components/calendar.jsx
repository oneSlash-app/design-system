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
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import IconButton from './iconButton';
import { focusRing, stateTransition } from './sharedStyles';
import { mover } from '../internal/mover';
import { addDays, addMonths, compare, formatLong, inRange, monthGrid, monthLabel, todayIso, weekday } from '../internal/date';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
var WEEKDAYS = [
    ['Su', 'Sunday'], ['Mo', 'Monday'], ['Tu', 'Tuesday'], ['We', 'Wednesday'], ['Th', 'Thursday'], ['Fr', 'Friday'], ['Sa', 'Saturday'],
];
// The day the tab stop starts on: the chosen day, else today, else the first day that can be picked
function startDay(value, min, max) {
    if (value)
        return value;
    var today = todayIso();
    if (min && compare(today, min) < 0)
        return min;
    if (max && compare(today, max) > 0)
        return max;
    return today;
}
// The days slide when the month changes: the old month is a copy that leaves as the new one comes in from its side. The
// month's name, its arrows and the days of the week stay still.
function useMonthSlide(month) {
    var area = useRef(null);
    var table = useRef(null);
    var before = useRef(null);
    var clean = useRef(function () { });
    var draw = useRef(function () { });
    var x = useState(function () { return mover(function (at) { return draw.current(at); }); })[0];
    useIsomorphicLayoutEffect(function () {
        var old = before.current;
        before.current = null;
        var _a = [area.current, table.current], box = _a[0], now = _a[1];
        if (!old || old.month === month || !box || !now)
            return;
        var way = month > old.month ? 1 : -1;
        var speed = x.speed;
        x.stop();
        clean.current();
        var width = now.offsetWidth;
        var copy = old.copy;
        __spreadArray([copy], Array.from(copy.querySelectorAll('[id]')), true).forEach(function (el) { return el.removeAttribute('id'); });
        copy.setAttribute('aria-hidden', 'true');
        copy.setAttribute('inert', '');
        copy.tHead.style.visibility = 'hidden';
        Object.assign(box.style, { position: 'relative', overflow: 'hidden' });
        Object.assign(copy.style, { position: 'absolute', top: "".concat(now.offsetTop, "px"), left: "".concat(now.offsetLeft, "px"), width: "".concat(width, "px"), pointerEvents: 'none' });
        box.appendChild(copy);
        box.style.minHeight = "".concat(now.offsetTop + Math.max(now.offsetHeight, copy.offsetHeight), "px");
        var _b = [now.tBodies[0], copy.tBodies[0]], days = _b[0], oldDays = _b[1];
        draw.current = function (at) {
            days.style.transform = "translateX(".concat(at, "px)");
            oldDays.style.transform = "translateX(".concat(at - way * width, "px)");
        };
        clean.current = function () {
            copy.remove();
            days.style.transform = '';
            box.style.position = box.style.overflow = box.style.minHeight = '';
            clean.current = function () { };
        };
        x.at += way * width;
        draw.current(x.at);
        x.go(0, 'slide', { velocity: speed, onEnd: function () { return clean.current(); } });
    }, [month, x]);
    useEffect(function () { return function () { return x.stop(); }; }, [x]);
    return {
        area: area,
        table: table,
        /** Before a change, while the old month is still drawn */
        keep: function () {
            if (table.current)
                before.current = { month: month, copy: table.current.cloneNode(true) };
        },
    };
}
// One month of days in a grid. The arrows move a day or a week, Home and End go to the start and end of the
// week, PageUp and PageDown a month (with Shift, a year). Weeks start on Sunday.
export default function Calendar(_a) {
    var id = _a.id, value = _a.value, onChange = _a.onChange, min = _a.min, max = _a.max, ariaLabel = _a["aria-label"], _b = _a.autoFocus, autoFocus = _b === void 0 ? false : _b;
    var _c = useState(function () { return startDay(value, min, max); }), active = _c[0], showDay = _c[1];
    var slide = useMonthSlide(active.slice(0, 7));
    var setActive = function (day) {
        if (day.slice(0, 7) !== active.slice(0, 7))
            slide.keep();
        showDay(day);
    };
    var moved = useRef(autoFocus);
    var today = todayIso();
    // A new value from outside moves the tab stop to it
    useEffect(function () {
        if (value)
            setActive(value);
    }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
    // After a key moves the tab stop, focus follows it
    useEffect(function () {
        var _a;
        if (!moved.current)
            return;
        moved.current = false;
        // The Popover may not be positioned yet on the first focus, so the page must not scroll to it
        (_a = document.getElementById("".concat(id, "-").concat(active))) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true });
    }, [active, id]);
    var onKeyDown = function (e) {
        if (!(e.target instanceof HTMLButtonElement) || e.altKey || e.ctrlKey || e.metaKey)
            return;
        var day = weekday(active);
        var next = {
            ArrowLeft: function () { return addDays(active, -1); },
            ArrowRight: function () { return addDays(active, 1); },
            ArrowUp: function () { return addDays(active, -7); },
            ArrowDown: function () { return addDays(active, 7); },
            Home: function () { return addDays(active, -day); },
            End: function () { return addDays(active, 6 - day); },
            PageUp: function () { return addMonths(active, e.shiftKey ? -12 : -1); },
            PageDown: function () { return addMonths(active, e.shiftKey ? 12 : 1); },
        }[e.key];
        if (!next)
            return;
        e.preventDefault();
        moved.current = true;
        setActive(next());
    };
    var pick = function (day) {
        setActive(day);
        if (inRange(day, min, max))
            onChange(day);
    };
    // Tab and Shift+Tab move between the month buttons and the day, so a Popover around the calendar does not
    // close first. Tab from the day and Shift+Tab from 'Previous month' keep their normal behaviour.
    var onTab = function (e) {
        var _a;
        if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey)
            return;
        var order = [
            document.getElementById("".concat(id, "-prev")),
            document.getElementById("".concat(id, "-next")),
            document.getElementById("".concat(id, "-").concat(active)),
        ];
        var index = order.indexOf(e.target);
        if (index < 0)
            return;
        var to = e.shiftKey ? index - 1 : index + 1;
        if (to < 0 || to > 2)
            return;
        e.preventDefault();
        e.stopPropagation();
        (_a = order[to]) === null || _a === void 0 ? void 0 : _a.focus();
    };
    var headingId = "".concat(id, "-heading");
    return (<div id={id} role="group" aria-label={ariaLabel} className="flex flex-col gap-small w-fit" onKeyDown={onTab}>
      <div className="flex items-center justify-between">
        <IconButton color="iconOnly" state="enabled" size="medium" icon={ChevronLeft} id={"".concat(id, "-prev")} ariaLabel="Previous month" onClick={function () { return setActive(addMonths(active, -1)); }}/>
        <div id={headingId} aria-live="polite" className="text-subtitle2 text-fg-primary">{monthLabel(active)}</div>
        <IconButton color="iconOnly" state="enabled" size="medium" icon={ChevronRight} id={"".concat(id, "-next")} ariaLabel="Next month" onClick={function () { return setActive(addMonths(active, 1)); }}/>
      </div>
      {/* Only the days are cut off while they slide, so the arrows keep their focus ring */}
      <div ref={slide.area}>
        <table ref={slide.table} role="grid" aria-labelledby={headingId} className="border-collapse" onKeyDown={onKeyDown}>
          <thead>
            <tr>
              {WEEKDAYS.map(function (_a) {
            var short = _a[0], long = _a[1];
            return (<th key={short} scope="col" abbr={long} className="w-10 h-8 text-caption font-normal text-fg-primary">{short}</th>);
        })}
            </tr>
          </thead>
          <tbody>
            {monthGrid(active).map(function (week, w) { return (<tr key={w}>
                {week.map(function (day, d) {
                if (!day)
                    return <td key={d} role="gridcell" className="p-0"/>;
                var selected = day === value;
                var allowed = inRange(day, min, max);
                var color = selected
                    ? 'bg-primary-dark text-primary-contrast cursor-pointer'
                    : allowed
                        ? 'text-fg-primary hover:bg-background-accent200 cursor-pointer'
                        : 'text-fg-disabled cursor-not-allowed';
                return (<td key={d} role="gridcell" aria-selected={selected} className="p-0">
                      <button type="button" id={"".concat(id, "-").concat(day)} tabIndex={day === active ? 0 : -1} aria-label={formatLong(day)} aria-current={day === today ? 'date' : undefined} aria-disabled={allowed ? undefined : true} className={"w-10 h-10 flex items-center justify-center rounded-control text-body2 ".concat(day === today ? 'border border-fg-primary' : '', " ").concat(color, " ").concat(stateTransition, " ").concat(focusRing)} onClick={function () { return pick(day); }}>
                        {Number(day.slice(8))}
                      </button>
                    </td>);
            })}
              </tr>); })}
          </tbody>
        </table>
      </div>
    </div>);
}
