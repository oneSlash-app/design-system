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
import React, { useId, useRef, useState } from 'react';
import ChartFrame, { labelRow, plotTop } from '../internal/chartFrame';
import { axisText, exactText, labelEvery, nextPoint, niceTicks } from '../internal/chart';
import { focusRing } from './sharedStyles';
var pct = function (n) { return "".concat(Math.round(n * 10000) / 100, "%"); };
/**
 * A column chart of one count per day or week, drawn by ODS: HTML columns sized in percent, so the server
 * and the browser render the same markup. The y axis starts at 0 with round ticks, short on the axis and
 * exact in the readout and the table. The plot is one tab stop: Left, Right, Home and End move the
 * highlighted bar, and the readout line under the title says its value. 'Show Table' gives the exact values.
 * A 0 or a value below 0 draws no bar (the axis starts at 0); its readout and table row give the value.
 */
export default function BarChart(_a) {
    var id = _a.id, title = _a.title, summary = _a.summary, data = _a.data, unit = _a.unit, _b = _a.labelHeader, labelHeader = _b === void 0 ? 'Date' : _b, _c = _a.format, format = _c === void 0 ? 'count' : _c, _d = _a.height, height = _d === void 0 ? 200 : _d, _e = _a.loading, loading = _e === void 0 ? false : _e, _f = _a.emptyText, emptyText = _f === void 0 ? 'No data for this range yet' : _f, ariaLabel = _a["aria-label"];
    var autoId = useId();
    var base = id !== null && id !== void 0 ? id : "bar-chart-".concat(autoId.replace(/:/g, ''));
    var _g = useState(-1), active = _g[0], setActive = _g[1];
    var plotRef = useRef(null);
    var values = data.map(function (d) { return d.value; }).filter(function (v) { return v !== null && Number.isFinite(v); });
    var empty = values.length === 0;
    // A count never gets a fractional tick
    var ticks = niceTicks(Math.max.apply(Math, __spreadArray([0], values, false)), 4, { integer: format === 'count' });
    var top = ticks[ticks.length - 1];
    // Past 24 points six labels leave too little room for 'Oct 18' on a phone, so a month gets four (as LineChart does)
    var most = data.length > 24 ? 4 : 6;
    var labels = new Set(labelEvery(data.length, most));
    var step = data.length > 0 ? Math.ceil(data.length / most) : 1;
    var point = data[active];
    var readout = point ? "".concat(point.label, ": ").concat(exactText(point.value, format, unit)) : '';
    var table = {
        columns: [labelHeader, unit ? unit.charAt(0).toUpperCase() + unit.slice(1) : 'Value'],
        rows: data.map(function (d) { return [d.label, exactText(d.value, format)]; }),
    };
    var onKeyDown = function (e) {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key))
            return;
        // The keys move the bar, not the page
        e.preventDefault();
        setActive(nextPoint(e.key, active, data.length));
    };
    // Pointer leave keeps the bar a keyboard user chose
    var onPointerLeave = function () {
        if (typeof document !== 'undefined' && document.activeElement === plotRef.current)
            return;
        setActive(-1);
    };
    var plot = (<div ref={plotRef} role="group" tabIndex={0} aria-label={ariaLabel} aria-labelledby={ariaLabel ? undefined : "".concat(base, "-title")} aria-describedby={"".concat(base, "-summary")} onKeyDown={onKeyDown} onPointerLeave={onPointerLeave} onBlur={function () { return setActive(-1); }} className={"rounded-control ".concat(focusRing)}>
      <div aria-hidden="true" className={"flex ".concat(plotTop)}>
        {/* Each tick is a line of no height, so justify-between puts it on its gridline */}
        <div className="flex min-w-[16px] flex-col justify-between pr-medium text-caption text-fg-secondary" style={{ height: height }}>
          {__spreadArray([], ticks, true).reverse().map(function (t) { return (<span key={t} className="flex h-0 items-center justify-end whitespace-nowrap">{axisText(t, format)}</span>); })}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="relative" style={{ height: height }}>
            {ticks.map(function (t) { return (<div key={t} className="absolute inset-x-0 border-t border-misc-divider" style={{ bottom: pct(t / top) }}/>); })}
            <div className="absolute inset-0 flex items-end gap-0.5">
              {data.map(function (d, i) { return (<div key={i} className="flex h-full min-w-0 flex-1 items-end justify-center" onPointerEnter={function () { return setActive(i); }}>
                  {d.value !== null && d.value > 0 && Number.isFinite(d.value) && (<div className={"w-full max-w-[64px] rounded-t border-2 border-transparent ".concat(i === active ? 'bg-fg-primary outline outline-2 outline-offset-1 outline-fg-primary' : 'bg-primary-main')} style={{ height: pct(d.value / top) }}/>)}
                </div>); })}
            </div>
          </div>
          <div className={"".concat(labelRow, " text-caption text-fg-secondary")}>
            {data.map(function (d, i) {
            if (!labels.has(i))
                return null;
            var slot = 1 / data.length;
            // A label may take the room up to the next label. The last keeps to the plot's right edge; the first may
            // reach 16px into the tick column, which is never narrower, so nothing scrolls sideways
            var room = pct(step * slot);
            var style = step > 1 && i === data.length - 1
                ? { right: 0, maxWidth: room }
                : { left: pct((i + 0.5) * slot), maxWidth: i === 0 ? "min(".concat(room, ", calc(").concat(pct(slot), " + 32px))") : room, transform: 'translateX(-50%)' };
            return (<span key={i} title={d.label} className="absolute top-0 truncate text-center" style={style}>
                  {d.label}
                </span>);
        })}
          </div>
        </div>
      </div>
    </div>);
    return (<ChartFrame id={base} title={title} summary={summary} readout={readout} loading={loading} empty={empty} emptyText={emptyText} table={table} plot={plot} height={height}/>);
}
