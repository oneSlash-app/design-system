'use client';
import React, { useId, useRef, useState } from 'react';
import ChartFrame, { labelRow, plotTop } from '../internal/chartFrame';
import { axisText, exactText, labelEvery, nextPoint, niceTicks, type ChartFormat } from '../internal/chart';
import { focusRing } from './sharedStyles';

export interface BarChartPoint {
  /** The x label as the caller wrote it: 'Nov 14' */
  label: string;
  /** `null` is no data: no bar, and 'No data' in the readout and the table. Never drawn as 0. */
  value: number | null;
}

export interface BarChartProps {
  id?: string;
  title: string;
  /** One sentence written from the data: 'Comments rose from 40 on Nov 10 to 72 on Nov 16.' */
  summary: string;
  data: BarChartPoint[];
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

const pct = (n: number) => `${Math.round(n * 10000) / 100}%`;

/**
 * A column chart of one count per day or week, drawn by ODS: HTML columns sized in percent, so the server
 * and the browser render the same markup. The y axis starts at 0 with round ticks, short on the axis and
 * exact in the readout and the table. The plot is one tab stop: Left, Right, Home and End move the
 * highlighted bar, and the readout line under the title says its value. 'Show Table' gives the exact values.
 * A 0 or a value below 0 draws no bar (the axis starts at 0); its readout and table row give the value.
 */
export default function BarChart({
  id,
  title,
  summary,
  data,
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

  const values = data.map((d) => d.value).filter((v): v is number => v !== null && Number.isFinite(v));
  const empty = values.length === 0;
  // A count never gets a fractional tick
  const ticks = niceTicks(Math.max(0, ...values), 4, { integer: format === 'count' });
  const top = ticks[ticks.length - 1];
  // Past 24 points six labels leave too little room for 'Oct 18' on a phone, so a month gets four (as LineChart does)
  const most = data.length > 24 ? 4 : 6;
  const labels = new Set(labelEvery(data.length, most));
  const step = data.length > 0 ? Math.ceil(data.length / most) : 1;
  const point = data[active];
  const readout = point ? `${point.label}: ${exactText(point.value, format, unit)}` : '';
  const table = {
    columns: [labelHeader, unit ? unit.charAt(0).toUpperCase() + unit.slice(1) : 'Value'],
    rows: data.map((d) => [d.label, exactText(d.value, format)]),
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    // The keys move the bar, not the page
    e.preventDefault();
    setActive(nextPoint(e.key, active, data.length));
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
              {data.map((d, i) => (
                <div key={i} className="flex h-full min-w-0 flex-1 items-end justify-center" onPointerEnter={() => setActive(i)}>
                  {d.value !== null && d.value > 0 && Number.isFinite(d.value) && (
                    <div
                      className={`w-full max-w-[64px] rounded-t border-2 border-transparent ${i === active ? 'bg-fg-primary outline outline-2 outline-offset-1 outline-fg-primary' : 'bg-primary-main'}`}
                      style={{ height: pct(d.value / top) }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className={`${labelRow} text-caption text-fg-secondary`}>
            {data.map((d, i) => {
              if (!labels.has(i)) return null;
              const slot = 1 / data.length;
              // A label may take the room up to the next label. The last keeps to the plot's right edge; the first may
              // reach 16px into the tick column, which is never narrower, so nothing scrolls sideways
              const room = pct(step * slot);
              const style: React.CSSProperties = step > 1 && i === data.length - 1
                ? { right: 0, maxWidth: room }
                : { left: pct((i + 0.5) * slot), maxWidth: i === 0 ? `min(${room}, calc(${pct(slot)} + 32px))` : room, transform: 'translateX(-50%)' };
              return (
                <span key={i} title={d.label} className="absolute top-0 truncate text-center" style={style}>
                  {d.label}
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
    />
  );
}
