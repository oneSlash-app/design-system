// Pure helpers behind BarChart and LineChart: the y ticks, which x labels to print, the keys that move
// the highlighted point, a line's SVG path and the number text. No DOM: the server and the browser
// draw the same markup.
import { formatCount, formatMoney } from '../components/formatNumber';

export type ChartFormat = 'count' | 'money';

const MANTISSAS = [1, 2, 2.5, 5, 10];
// Float steps (0.1 * 3) would print '0.30000000000000004'
const clean = (n: number) => Number(n.toPrecision(12));

/**
 * The y ticks from 0: round steps of 1, 2, 2.5 or 5 × 10ⁿ, the last tick at or above `max`, 3 to 5 ticks.
 * `max` 0 (or below, or not a number) gives `[0, 1]`. With `integer` (counts) the step is a whole number of
 * at least 1, so max 1 gives `[0, 1]`, max 2 `[0, 1, 2]` and max 10 `[0, 5, 10]`.
 */
export function niceTicks(max: number, count = 4, { integer = false }: { integer?: boolean } = {}): number[] {
  if (!Number.isFinite(max) || max <= 0) return [0, 1];
  const raw = max / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const fits = (m: number) => power * m >= raw - 1e-12 && (!integer || Number.isInteger(clean(power * m)));
  const step = integer && raw <= 1 ? 1 : clean(power * MANTISSAS.find(fits)!);
  const last = Math.ceil(clean(max / step));
  return Array.from({ length: last + 1 }, (_, i) => clean(i * step));
}

/**
 * The indexes of the x labels to print: the first, the last and every `ceil(n / most)`th. When the run
 * misses the last, the last replaces the run's final label: it is right-aligned and takes up to a step of
 * room, so beside a label less than a step away it would always overlap.
 */
export function labelEvery(n: number, most = 6): number[] {
  if (n <= 0) return [];
  const step = Math.ceil(n / most);
  const out: number[] = [];
  for (let i = 0; i < n; i += step) out.push(i);
  const last = n - 1;
  // The run starts at 0, so it can only miss the last when it has more than one label
  if (out[out.length - 1] !== last) out[out.length - 1] = last;
  return out;
}

/**
 * The point a key moves to: Left and Right by one with no wrap, Home the first, End the last. Any other key
 * keeps `current`. `current` -1 is no point yet: Right and Home start at the first, Left and End at the last.
 */
export function nextPoint(key: string, current: number, count: number): number {
  if (count <= 0) return current;
  const lastIndex = count - 1;
  switch (key) {
    case 'ArrowRight':
      return current < 0 ? 0 : Math.min(lastIndex, current + 1);
    case 'ArrowLeft':
      return current < 0 ? lastIndex : Math.max(0, current - 1);
    case 'Home':
      return 0;
    case 'End':
      return lastIndex;
    default:
      return current;
  }
}

const short = (n: number) => String(Math.round(n * 100) / 100);

/** The x of point `i` of `n` in a 0 to 100 box. One point sits in the middle. */
export const pointX = (i: number, n: number) => (n <= 1 ? 50 : (i / (n - 1)) * 100);

/**
 * An SVG `d` in a 0 to 100 box, 0 at the bottom and `top` at the top. Each run of values starts with `M`, so a
 * `null` breaks the line. The axis starts at 0, so a value below 0 is drawn at 0 and never below the plot.
 */
export function linePath(values: (number | null)[], top: number): string {
  let d = '';
  let drawing = false;
  values.forEach((v, i) => {
    if (v === null || !Number.isFinite(v)) {
      drawing = false;
      return;
    }
    const y = 100 - (top > 0 ? (Math.max(0, v) / top) * 100 : 0);
    d += `${drawing ? 'L' : 'M'}${short(pointX(i, values.length))} ${short(y)}`;
    drawing = true;
  });
  return d;
}

/** A tick: compact from 10,000 up ('12.4K', '$12.4K'), else exact. */
export function axisText(n: number, format: ChartFormat = 'count'): string {
  return format === 'money' ? formatMoney(n, { compact: true }) : formatCount(n, { compact: true });
}

/** The exact value with its unit, for the readout and the table: '1,234,567 comments', '$18.40', 'No data'. */
export function exactText(n: number | null, format: ChartFormat = 'count', unit?: string): string {
  if (n === null || !Number.isFinite(n)) return 'No data';
  const text = format === 'money' ? formatMoney(n) : formatCount(n);
  return unit ? `${text} ${unit}` : text;
}

/**
 * A point of named series in words, each value's exact text before its name: 'Nov 14: 58 opened, 41 done'.
 * A gap in one series reads 'No data for done'; a point with no value in any series reads 'Nov 14: No data'.
 */
export function seriesReadout(label: string, points: { name: string; value: number | null }[], format: ChartFormat = 'count', unit?: string): string {
  const has = (v: number | null): v is number => v !== null && Number.isFinite(v);
  if (!points.some((p) => has(p.value))) return `${label}: No data`;
  const parts = points.map((p) => (has(p.value) ? `${exactText(p.value, format, unit)} ${p.name}` : `No data for ${p.name}`));
  return `${label}: ${parts.join(', ')}`;
}

export interface StackDay {
  /** One per series; null when missing or not a finite number */
  values: (number | null)[];
  /** The true sum, or null when any series is missing */
  total: number | null;
  /** The sum of the positive values, or 0 when total is null. The bar's height. */
  height: number;
}

export interface Stack {
  days: StackDay[];
  /** Per series, over complete days only */
  totals: (number | null)[];
  /** Over complete days only */
  total: number | null;
  /** Some day is not complete */
  gaps: boolean;
}

const known = (v: number | null | undefined): v is number => typeof v === 'number' && Number.isFinite(v);
const add = (values: number[]) => clean(values.reduce((sum, v) => sum + v, 0));

/** The sums of `n` stacked days. A day with any series missing has no total and no bar. */
export function stackDays(n: number, series: { values: (number | null)[] }[]): Stack {
  const days: StackDay[] = Array.from({ length: n }, (_, i) => {
    const values = series.map((s) => {
      const v = s.values[i];
      return known(v) ? v : null;
    });
    if (!values.every(known)) return { values, total: null, height: 0 };
    return { values, total: add(values), height: add(values.filter((v) => v > 0)) };
  });
  const complete = days.filter((d) => d.total !== null);
  const sum = (pick: (d: StackDay) => number) => (complete.length ? add(complete.map(pick)) : null);
  return {
    days,
    totals: series.map((_, k) => sum((d) => d.values[k]!)),
    total: sum((d) => d.total!),
    gaps: complete.length < days.length,
  };
}

/**
 * A stacked day in words: 'Nov 14: 58 comments. Figma 30, Jira 28.' With a source missing there is no
 * total: 'Nov 14: Figma 30, No data for Jira.'
 */
export function stackReadout(label: string, parts: { name: string; value: number | null }[], format: ChartFormat = 'count', unit?: string): string {
  if (!parts.some((p) => known(p.value))) return `${label}: No data`;
  const list = parts.map((p) => (known(p.value) ? `${p.name} ${exactText(p.value, format)}` : `No data for ${p.name}`)).join(', ');
  if (!parts.every((p) => known(p.value))) return `${label}: ${list}.`;
  return `${label}: ${exactText(add(parts.map((p) => p.value!)), format, unit)}. ${list}.`;
}
