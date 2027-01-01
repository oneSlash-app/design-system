'use client';
import React, { useId, useRef, useState } from 'react';
import ChartFrame, { labelRow, plotTop } from '../internal/chartFrame';
import { axisText, exactText, labelEvery, nextPoint, niceTicks, stackDays, stackReadout, type ChartFormat } from '../internal/chart';
import { focusRing } from './sharedStyles';

export interface BarChartPoint {
  /** The x label as the caller wrote it: 'Nov 14' */
  label: string;
  /** `null` is no data: no bar, and 'No data' in the readout and the table. Never drawn as 0. */
  value: number | null;
}

export interface BarSeries {
  /** The source's name, in the list, the readout and the table: 'Figma' */
  name: string;
  /** One value per label. `null` or a missing entry is no data, and that day draws no bar. */
  values: (number | null)[];
}

interface BarChartBase {
  id?: string;
  title: string;
  /** One sentence written from the data: 'Comments rose from 40 on Nov 10 to 72 on Nov 16.' */
  summary: string;
  /** What is counted, after the number in the readout ('58 comments') and as the table's value column */
  unit?: string;
  /** The table's first column, naming the labels. 'Date' fits days and weeks; name it for anything else ('Team'). */
  labelHeader?: string;
  format?: ChartFormat;
  /** The plot's height in px */
  height?: number;
  loading?: boolean;
  /** Shown in the plot's place when no point has a value */
  emptyText?: string;
  /** Names the plot in place of the title */
  'aria-label'?: string;
}

/** One count per point in `data`, or two to four `series` stacked over `labels` */
export type BarChartProps = BarChartBase &
  (
    | { data: BarChartPoint[]; labels?: never; series?: never }
    | {
        data?: never;
        labels: string[];
        /** The first sits at the bottom. With more than four sources, add the smallest as 'Other'. */
        series: [BarSeries, BarSeries] | [BarSeries, BarSeries, BarSeries] | [BarSeries, BarSeries, BarSeries, BarSeries];
      }
  );

const pct = (n: number) => `${Math.round(n * 10000) / 100}%`;

// Stacked fills, bottom first: solid, stripes, dots, outline. They differ by pattern, not by hue, so they
// hold in forced colors, where every one is CanvasText.
const patterned = 'text-primary-main [forced-color-adjust:none] [@media(forced-colors:active)]:[color:CanvasText]';
const fills: { className: string; style?: React.CSSProperties }[] = [
  { className: 'bg-primary-main [forced-color-adjust:none] [@media(forced-colors:active)]:[background-color:CanvasText]' },
  { className: patterned, style: { backgroundImage: 'repeating-linear-gradient(45deg, currentColor 0 2px, transparent 2px 5px)' } },
  { className: patterned, style: { backgroundImage: 'radial-gradient(currentColor 1.5px, transparent 2px)', backgroundSize: '5px 5px' } },
  // An inset shadow, not a border: a border takes room, and would draw this source larger than its share
  { className: `shadow-[inset_0_0_0_2px_currentColor] ${patterned}` },
];

/**
 * A column chart of one count per day or week, drawn by ODS: HTML columns sized in percent, so the server
 * and the browser render the same markup. The y axis starts at 0 with round ticks, short on the axis and
 * exact in the readout and the table. The plot is one tab stop: Left, Right, Home and End move the
 * highlighted bar, and the readout line under the title says its value. 'Show Table' gives the exact values.
 * A 0 or a value below 0 draws no bar (the axis starts at 0); its readout and table row give the value.
 * With `series` each column stacks its sources, a list under the plot names them with their totals, and a
 * day with a source missing draws no bar.
 */
export default function BarChart({
  id,
  title,
  summary,
  data,
  labels: seriesLabels,
  series,
  unit,
  labelHeader = 'Date',
  format = 'count',
  height = 200,
  loading = false,
  emptyText = 'No data for this range yet',
  'aria-label': ariaLabel,
}: BarChartProps) {
  const autoId = useId();
  const base = id ?? `bar-chart-${autoId.replace(/:/g, '')}`;
  const [active, setActive] = useState(-1);
  const plotRef = useRef<HTMLDivElement>(null);

  const names = series?.map((x) => x.name) ?? [];
  const x = series ? (seriesLabels ?? []) : (data ?? []).map((d) => d.label);
  const n = x.length;
  const stack = series ? stackDays(n, series) : null;
  const values = stack
    ? stack.days.flatMap((d) => d.values).filter((v): v is number => v !== null)
    : (data ?? []).map((d) => d.value).filter((v): v is number => v !== null && Number.isFinite(v));
  const empty = values.length === 0;
  // A count never gets a fractional tick
  const heights = stack ? stack.days.map((d) => d.height) : values;
  const ticks = niceTicks(Math.max(0, ...heights), 4, { integer: format === 'count' });
  const top = ticks[ticks.length - 1];
  // Past 24 points six labels leave too little room for 'Oct 18' on a phone, so a month gets four (as LineChart does)
  const most = n > 24 ? 4 : 6;
  const labels = new Set(labelEvery(n, most));
  const step = n > 0 ? Math.ceil(n / most) : 1;
  const parts = (i: number) => names.map((name, k) => ({ name, value: stack!.days[i].values[k] }));
  const readout =
    active < 0 || active >= n
      ? ''
      : stack
        ? stackReadout(x[active], parts(active), format, unit)
        : `${x[active]}: ${exactText(data![active].value, format, unit)}`;
  // The longest day in words, so the readout line keeps its height when a day is chosen
  const longest = stack ? x.map((label, i) => stackReadout(label, parts(i), format, unit)).reduce((a, b) => (b.length > a.length ? b : a), '') : undefined;
  const table = {
    columns: stack ? [labelHeader, ...names, 'Total'] : [labelHeader, unit ? unit.charAt(0).toUpperCase() + unit.slice(1) : 'Value'],
    rows: stack
      ? stack.days.map((d, i) => [x[i], ...d.values.map((v) => exactText(v, format)), exactText(d.total, format)])
      : (data ?? []).map((d) => [d.label, exactText(d.value, format)]),
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    // The keys move the bar, not the page
    e.preventDefault();
    setActive(nextPoint(e.key, active, n));
  };
  // Pointer leave keeps the bar a keyboard user chose
  const onPointerLeave = () => {
    if (typeof document !== 'undefined' && document.activeElement === plotRef.current) return;
    setActive(-1);
  };

  const plot = (
    <div
      ref={plotRef}
      role="group"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel ? undefined : `${base}-title`}
      aria-describedby={`${base}-summary`}
      onKeyDown={onKeyDown}
      onPointerLeave={onPointerLeave}
      onBlur={() => setActive(-1)}
      className={`rounded-control ${focusRing}`}
    >
      <div aria-hidden="true" className={`flex ${plotTop}`}>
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
            <div className="absolute inset-0 flex items-end gap-0.5">
              {x.map((_, i) => (
                <div key={i} className="flex h-full min-w-0 flex-1 items-end justify-center" onPointerEnter={() => setActive(i)}>
                  {stack ? (
                    stack.days[i].height > 0 && (
                      <div
                        className={`flex w-full max-w-[64px] flex-col-reverse rounded-t ${i === active ? 'outline outline-2 outline-offset-1 outline-fg-primary' : ''}`}
                        style={{ height: pct(stack.days[i].height / top) }}
                      >
                        {stack.days[i].values.map((v, k, all) => {
                          if (v === null || v <= 0) return null;
                          const last = !all.slice(k + 1).some((w) => w !== null && w > 0);
                          return (
                            // The segment is exactly its share of the day (the grow factors add to 1, even for
                            // money below 1). The 2px gap above it comes out of its own fill, so it adds no height.
                            <div key={k} data-series={k} className="relative min-h-0 basis-0" style={{ flexGrow: v / stack.days[i].height }}>
                              <div
                                className={`absolute inset-x-0 bottom-0 ${last ? 'top-0 rounded-t' : 'top-0.5'} ${fills[k].className}`}
                                style={fills[k].style}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )
                  ) : (
                    data![i].value !== null && data![i].value! > 0 && Number.isFinite(data![i].value) && (
                      <div
                        className={`w-full max-w-[64px] rounded-t border-2 border-transparent ${i === active ? 'bg-fg-primary outline outline-2 outline-offset-1 outline-fg-primary' : 'bg-primary-main'}`}
                        style={{ height: pct(data![i].value! / top) }}
                      />
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className={`${labelRow} text-caption text-fg-secondary`}>
            {x.map((label, i) => {
              if (!labels.has(i)) return null;
              const slot = 1 / n;
              // A label may take the room up to the next label. The last keeps to the plot's right edge; the first may
              // reach 16px into the tick column, which is never narrower, so nothing scrolls sideways
              const room = pct(step * slot);
              const style: React.CSSProperties = step > 1 && i === n - 1
                ? { right: 0, maxWidth: room }
                : { left: pct((i + 0.5) * slot), maxWidth: i === 0 ? `min(${room}, calc(${pct(slot)} + 32px))` : room, transform: 'translateX(-50%)' };
              return (
                <span key={i} title={label} className="absolute top-0 truncate text-center" style={style}>
                  {label}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  // The only legend: each source in the order the bars stack, bottom first. While loading, the names only.
  const list = stack && (loading || !empty) ? (
    <ul aria-label="Sources" className="flex flex-col gap-small text-body2">
      {names.map((name, k) => (
        <li key={k} className="flex items-center gap-small">
          <span aria-hidden="true" className={`h-3 w-3 shrink-0 ${fills[k].className}`} style={fills[k].style} />
          <span className="min-w-0 flex-1 break-words text-fg-primary">{name}</span>
          {!loading && <span className="whitespace-nowrap text-fg-secondary">{exactText(stack.totals[k], format)}</span>}
        </li>
      ))}
      {!loading && (
        <li className="flex items-center gap-small border-t border-misc-divider pt-small text-fg-primary">
          <span className="min-w-0 flex-1">{stack.gaps ? 'Total on the days with data' : 'Total'}</span>
          <span className="whitespace-nowrap">{exactText(stack.total, format, unit)}</span>
        </li>
      )}
    </ul>
  ) : undefined;

  return (
    <ChartFrame
      id={base}
      title={title}
      summary={summary}
      readout={readout}
      readoutRoom={longest}
      loading={loading}
      empty={empty}
      emptyText={emptyText}
      table={table}
      plot={plot}
      footer={list}
      height={height}
    />
  );
}
