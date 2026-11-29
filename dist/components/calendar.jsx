'use client';
import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import IconButton from './iconButton';
import { focusRing, stateTransition } from './sharedStyles';
import { addDays, addMonths, compare, formatLong, inRange, monthGrid, monthLabel, todayIso, weekday } from '../internal/date';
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
// One month of days in a grid. The arrows move a day or a week, Home and End go to the start and end of the
// week, PageUp and PageDown a month (with Shift, a year). Weeks start on Sunday.
export default function Calendar(_a) {
    var id = _a.id, value = _a.value, onChange = _a.onChange, min = _a.min, max = _a.max, ariaLabel = _a["aria-label"], _b = _a.autoFocus, autoFocus = _b === void 0 ? false : _b;
    var _c = useState(function () { return startDay(value, min, max); }), active = _c[0], setActive = _c[1];
    var moved = useRef(autoFocus);
    var today = todayIso();
    // A new value from outside moves the tab stop to it
    useEffect(function () {
        if (value)
            setActive(value);
    }, [value]);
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
      <table role="grid" aria-labelledby={headingId} className="border-collapse" onKeyDown={onKeyDown}>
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
    </div>);
}
