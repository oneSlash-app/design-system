'use client';
import React, { useId, useRef, useState } from 'react';
import ChartFrame, { labelRow, plotTop } from '../internal/chartFrame';
import { axisText, exactText, labelEvery, linePath, nextPoint, niceTicks, pointX, seriesReadout, type ChartFormat } from '../internal/chart';
import { focusRing } from './sharedStyles';

export interface LineSeries {
  /** Read after each value, so a lower-case word fits: 'opened' reads '58 opened'. The legend and the table capitalize it. */
  name: string;
  /**
   * One value per label. `null` is no data: the line breaks there, and the readout and the table say 'No data'.
   * The y axis starts at 0, so a value below 0 is drawn at 0; the readout and the table keep the value.
   */
  values: (number | null)[];
}

export interface LineChartProps {
  id?: string;
  title: string;
  /** One sentence written from the data: 'More tasks were opened than done on every day but Nov 12.' */
  summary: string;
  /** The x labels as the caller wrote them: 'Nov 14' */
  labels: string[];
  /** One or two series. The first is a solid `primary.main` line, the second a dashed `text.secondary` one. */
  series: [LineSeries] | [LineSeries, LineSeries];
  /** What is counted, after each number in the readout and the table: unit 'tasks' reads '58 tasks opened' */
  unit?: string;
  /** The table's first column, naming the labels */
  labelHeader?: string;
  format?: ChartFormat;
  /** The plot's height in px */
  height?: number;
  loading?: boolean;
  /** Shown in the plot's place when no point has a value */
  emptyText?: string;
}

const pct = (n: number) => `${Math.round(n * 10000) / 100}%`;
const has = (v: number | null | undefined): v is number => typeof v === 'number' && Number.isFinite(v);
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
// Series 1 solid in primary.main, series 2 dashed in text.secondary, so they never rely on hue. In forced colors
// the stroke is CanvasText: the system keeps an SVG's own colour, which can be dark grey on a black Canvas
const forced = '[@media(forced-colors:active)]:[stroke:CanvasText]';
const looks = [
  { stroke: `stroke-current text-primary-main ${forced}`, dot: 'bg-primary-main', dash: undefined },
  { stroke: `stroke-current text-fg-secondary ${forced}`, dot: 'bg-fg-secondary', dash: '6 4' },
];

/**
 * A line chart of one or two trends, drawn by ODS: one SVG path per series stretched over the plot with a
 * stroke that does not scale, and every label in HTML, so the server and the browser render the same markup.
 * A `null` breaks the line; a point with no neighbour on either side shows as a dot. The plot is one tab stop:
 * Left, Right, Home and End move the highlighted day, and the readout line under the title names every series.
 * 'Show Table' gives the exact values.
 */
export default function LineChart({
  id,
  title,
  summary,
  labels,
  series,
  unit,
  labelHeader = 'Date',
  format = 'count',
  height = 200,
  loading = false,
  emptyText = 'No data for this range yet',
}: LineChartProps) {
  const autoId = useId();
  const base = id ?? `line-chart-${autoId.replace(/:/g, '')}`;
  const [active, setActive] = useState(-1);
  const plotRef = useRef<HTMLDivElement>(null);

  const n = labels.length;
  const values = series.flatMap((s) => s.values.slice(0, n)).filter(has);
  const empty = n === 0 || values.length === 0;
  const ticks = niceTicks(Math.max(0, ...values), 4, { integer: format === 'count' });
  const top = ticks[ticks.length - 1];
  // Past 24 points six labels leave too little room for 'Oct 18' on a phone, so a month gets four
  const most = n > 24 ? 4 : 6;
  const shown = labelEvery(n, most);
  // Labels sit a step apart or more: each may take two thirds of a step, so a centered one and its neighbour never touch
  const room = n > 1 ? (Math.ceil(n / most) / (n - 1)) * (2 / 3) : 1;
  const readout = active >= 0 && active < n
    ? seriesReadout(labels[active], series.map((s) => ({ name: s.name, value: s.values[active] ?? null })), format, unit)
    : '';
  const table = {
    columns: [labelHeader, ...series.map((s) => capitalize(s.name))],
    rows: labels.map((label, i) => [label, ...series.map((s) => exactText(s.values[i] ?? null, format, unit))]),
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    // The keys move the day, not the page
    e.preventDefault();
    setActive(nextPoint(e.key, active, n));
  };
  // Pointer leave keeps the day a keyboard user chose
  const onPointerLeave = () => {
    if (typeof document !== 'undefined' && document.activeElement === plotRef.current) return;
    setActive(-1);
  };

  // Shown while loading too, so the plot does not move down when the data arrives
  const legend = series.length > 1 && (loading || !empty) ? (
    <ul className="flex flex-wrap gap-x-large gap-y-small">
      {series.map((s, k) => (
        <li key={k} className="flex items-center gap-small">
          <svg width="24" height="8" viewBox="0 0 24 8" aria-hidden="true">
            <line x1="0" y1="4" x2="24" y2="4" className={looks[k].stroke} strokeDasharray={looks[k].dash} strokeWidth={2} />
          </svg>
          <span className="text-body2 text-fg-primary">{capitalize(s.name)}</span>
        </li>
      ))}
    </ul>
  ) : undefined;

  const plot = (
    <div
      ref={plotRef}
      role="group"
      tabIndex={0}
      aria-labelledby={`${base}-title`}
      aria-describedby={`${base}-summary`}
      onKeyDown={onKeyDown}
      onPointerLeave={onPointerLeave}
      onBlur={() => setActive(-1)}
      className={`rounded-control ${focusRing}`}
    >
      {/* Room on the right for the last point's dot, so it never reaches past the figure */}
      <div aria-hidden="true" className={`flex pr-1.5 ${plotTop}`}>
        {/* Each tick is a line of no height, so justify-between puts it on its gridline */}
        <div className="flex min-w-[16px] flex-col justify-between pr-medium text-caption text-fg-secondary" style={{ height }}>
          {[...ticks].reverse().map((t) => (
            <span key={t} className="flex h-0 items-center justify-end whitespace-nowrap">{axisText(t, format)}</span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="relative" style={{ height }}>
            {ticks.map((t) => (
              <div key={t} className="absolute inset-x-0 border-t border-misc-divider" style={{ bottom: pct(t / top) }} />
            ))}
            {active >= 0 && active < n && (
              <div className="absolute inset-y-0 border-l border-misc-divider" style={{ left: pct(pointX(active, n) / 100) }} />
            )}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
              {series.map((s, k) => (
                <path
                  key={k}
                  d={linePath(s.values.slice(0, n), top)}
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className={looks[k].stroke}
                  strokeDasharray={looks[k].dash}
                />
              ))}
            </svg>
            {series.map((s, k) =>
              labels.map((_, i) => {
                const v = s.values[i];
                if (!has(v)) return null;
                // A point with no neighbour draws no line, so it shows as a dot; the chosen day shows one per series
                const lone = !has(s.values[i - 1]) && !has(s.values[i + 1]);
                if (!lone && i !== active) return null;
                return (
                  <span
                    key={`${k}-${i}`}
                    className={`absolute h-3 w-3 rounded-full border-2 border-background-default ${looks[k].dot}`}
                    style={{ left: pct(pointX(i, n) / 100), bottom: pct(Math.max(0, v) / top), transform: 'translate(-50%, 50%)' }}
                  />
                );
              }),
            )}
            {/* One hit area per day, reaching halfway to its neighbours */}
            <div className="absolute inset-0 flex">
              {labels.map((_, i) => (
                <div key={i} className="h-full" style={{ flexGrow: n > 1 && (i === 0 || i === n - 1) ? 1 : 2, flexBasis: 0 }} onPointerEnter={() => setActive(i)} />
              ))}
            </div>
          </div>
          <div className={`${labelRow} text-caption text-fg-secondary`}>
            {shown.map((i) => {
              const x = pointX(i, n) / 100;
              // The first and the last keep to the plot's edges; the rest are centered on their point
              const style: React.CSSProperties = n === 1
                ? { left: '50%', maxWidth: '100%', transform: 'translateX(-50%)' }
                : i === 0
                  ? { left: 0, maxWidth: pct(room) }
                  : i === n - 1
                    ? { right: 0, maxWidth: pct(room) }
                    : { left: pct(x), maxWidth: pct(room), transform: 'translateX(-50%)' };
              return (
                <span key={i} title={labels[i]} className="absolute top-0 truncate text-center" style={style}>
                  {labels[i]}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ChartFrame
      id={base}
      title={title}
      summary={summary}
      readout={readout}
      loading={loading}
      empty={empty}
      emptyText={emptyText}
      table={table}
      plot={plot}
      height={height}
      legend={legend}
    />
  );
}
