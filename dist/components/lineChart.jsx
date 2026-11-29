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
import { axisText, exactText, labelEvery, linePath, nextPoint, niceTicks, pointX, seriesReadout } from '../internal/chart';
import { focusRing } from './sharedStyles';
var pct = function (n) { return "".concat(Math.round(n * 10000) / 100, "%"); };
var has = function (v) { return typeof v === 'number' && Number.isFinite(v); };
var capitalize = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
// Series 1 solid in primary.main, series 2 dashed in text.secondary, so they never rely on hue. In forced colors
// the stroke is CanvasText: the system keeps an SVG's own colour, which can be dark grey on a black Canvas
var forced = '[@media(forced-colors:active)]:[stroke:CanvasText]';
var looks = [
    { stroke: "stroke-current text-primary-main ".concat(forced), dot: 'bg-primary-main', dash: undefined },
    { stroke: "stroke-current text-fg-secondary ".concat(forced), dot: 'bg-fg-secondary', dash: '6 4' },
];
/**
 * A line chart of one or two trends, drawn by ODS: one SVG path per series stretched over the plot with a
 * stroke that does not scale, and every label in HTML, so the server and the browser render the same markup.
 * A `null` breaks the line; a point with no neighbour on either side shows as a dot. The plot is one tab stop:
 * Left, Right, Home and End move the highlighted day, and the readout line under the title names every series.
 * 'Show Table' gives the exact values.
 */
export default function LineChart(_a) {
    var id = _a.id, title = _a.title, summary = _a.summary, labels = _a.labels, series = _a.series, unit = _a.unit, _b = _a.labelHeader, labelHeader = _b === void 0 ? 'Date' : _b, _c = _a.format, format = _c === void 0 ? 'count' : _c, _d = _a.height, height = _d === void 0 ? 200 : _d, _e = _a.loading, loading = _e === void 0 ? false : _e, _f = _a.emptyText, emptyText = _f === void 0 ? 'No data for this range yet' : _f;
    var autoId = useId();
    var base = id !== null && id !== void 0 ? id : "line-chart-".concat(autoId.replace(/:/g, ''));
    var _g = useState(-1), active = _g[0], setActive = _g[1];
    var plotRef = useRef(null);
    var n = labels.length;
    var values = series.flatMap(function (s) { return s.values.slice(0, n); }).filter(has);
    var empty = n === 0 || values.length === 0;
    var ticks = niceTicks(Math.max.apply(Math, __spreadArray([0], values, false)), 4, { integer: format === 'count' });
    var top = ticks[ticks.length - 1];
    // Past 24 points six labels leave too little room for 'Oct 18' on a phone, so a month gets four
    var most = n > 24 ? 4 : 6;
    var shown = labelEvery(n, most);
    // Labels sit a step apart or more: each may take two thirds of a step, so a centered one and its neighbour never touch
    var room = n > 1 ? (Math.ceil(n / most) / (n - 1)) * (2 / 3) : 1;
    var readout = active >= 0 && active < n
        ? seriesReadout(labels[active], series.map(function (s) { var _a; return ({ name: s.name, value: (_a = s.values[active]) !== null && _a !== void 0 ? _a : null }); }), format, unit)
        : '';
    var table = {
        columns: __spreadArray([labelHeader], series.map(function (s) { return capitalize(s.name); }), true),
        rows: labels.map(function (label, i) { return __spreadArray([label], series.map(function (s) { var _a; return exactText((_a = s.values[i]) !== null && _a !== void 0 ? _a : null, format, unit); }), true); }),
    };
    var onKeyDown = function (e) {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key))
            return;
        // The keys move the day, not the page
        e.preventDefault();
        setActive(nextPoint(e.key, active, n));
    };
    // Pointer leave keeps the day a keyboard user chose
    var onPointerLeave = function () {
        if (typeof document !== 'undefined' && document.activeElement === plotRef.current)
            return;
        setActive(-1);
    };
    // Shown while loading too, so the plot does not move down when the data arrives
    var legend = series.length > 1 && (loading || !empty) ? (<ul className="flex flex-wrap gap-x-large gap-y-small">
      {series.map(function (s, k) { return (<li key={k} className="flex items-center gap-small">
          <svg width="24" height="8" viewBox="0 0 24 8" aria-hidden="true">
            <line x1="0" y1="4" x2="24" y2="4" className={looks[k].stroke} strokeDasharray={looks[k].dash} strokeWidth={2}/>
          </svg>
          <span className="text-body2 text-fg-primary">{capitalize(s.name)}</span>
        </li>); })}
    </ul>) : undefined;
    var plot = (<div ref={plotRef} role="group" tabIndex={0} aria-labelledby={"".concat(base, "-title")} aria-describedby={"".concat(base, "-summary")} onKeyDown={onKeyDown} onPointerLeave={onPointerLeave} onBlur={function () { return setActive(-1); }} className={"rounded-control ".concat(focusRing)}>
      {/* Room on the right for the last point's dot, so it never reaches past the figure */}
      <div aria-hidden="true" className={"flex pr-1.5 ".concat(plotTop)}>
        {/* Each tick is a line of no height, so justify-between puts it on its gridline */}
        <div className="flex min-w-[16px] flex-col justify-between pr-medium text-caption text-fg-secondary" style={{ height: height }}>
          {__spreadArray([], ticks, true).reverse().map(function (t) { return (<span key={t} className="flex h-0 items-center justify-end whitespace-nowrap">{axisText(t, format)}</span>); })}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="relative" style={{ height: height }}>
            {ticks.map(function (t) { return (<div key={t} className="absolute inset-x-0 border-t border-misc-divider" style={{ bottom: pct(t / top) }}/>); })}
            {active >= 0 && active < n && (<div className="absolute inset-y-0 border-l border-misc-divider" style={{ left: pct(pointX(active, n) / 100) }}/>)}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
              {series.map(function (s, k) { return (<path key={k} d={linePath(s.values.slice(0, n), top)} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className={looks[k].stroke} strokeDasharray={looks[k].dash}/>); })}
            </svg>
            {series.map(function (s, k) {
            return labels.map(function (_, i) {
                var v = s.values[i];
                if (!has(v))
                    return null;
                // A point with no neighbour draws no line, so it shows as a dot; the chosen day shows one per series
                var lone = !has(s.values[i - 1]) && !has(s.values[i + 1]);
                if (!lone && i !== active)
                    return null;
                return (<span key={"".concat(k, "-").concat(i)} className={"absolute h-3 w-3 rounded-full border-2 border-background-default ".concat(looks[k].dot)} style={{ left: pct(pointX(i, n) / 100), bottom: pct(Math.max(0, v) / top), transform: 'translate(-50%, 50%)' }}/>);
            });
        })}
            {/* One hit area per day, reaching halfway to its neighbours */}
            <div className="absolute inset-0 flex">
              {labels.map(function (_, i) { return (<div key={i} className="h-full" style={{ flexGrow: n > 1 && (i === 0 || i === n - 1) ? 1 : 2, flexBasis: 0 }} onPointerEnter={function () { return setActive(i); }}/>); })}
            </div>
          </div>
          <div className={"".concat(labelRow, " text-caption text-fg-secondary")}>
            {shown.map(function (i) {
            var x = pointX(i, n) / 100;
            // The first and the last keep to the plot's edges; the rest are centered on their point
            var style = n === 1
                ? { left: '50%', maxWidth: '100%', transform: 'translateX(-50%)' }
                : i === 0
                    ? { left: 0, maxWidth: pct(room) }
                    : i === n - 1
                        ? { right: 0, maxWidth: pct(room) }
                        : { left: pct(x), maxWidth: pct(room), transform: 'translateX(-50%)' };
            return (<span key={i} title={labels[i]} className="absolute top-0 truncate text-center" style={style}>
                  {labels[i]}
                </span>);
        })}
          </div>
        </div>
      </div>
    </div>);
    return (<ChartFrame id={base} title={title} summary={summary} readout={readout} loading={loading} empty={empty} emptyText={emptyText} table={table} plot={plot} height={height} legend={legend}/>);
}
