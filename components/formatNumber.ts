// Number formatting for counts, money, shares, sizes, durations and change lines.
// One fixed locale ('en-US') so a server and a browser print the same string and nothing mismatches on hydration.
const LOCALE = 'en-US';
const COMPACT_FROM = 10_000;

const DASH = '–';
const finite = (n: number | null | undefined): n is number => typeof n === 'number' && Number.isFinite(n);

const exact = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 20 });
const whole = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });
const compactCount = new Intl.NumberFormat(LOCALE, { notation: 'compact', maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 0 });

const money = (currency: string, compact: boolean) =>
  new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency,
    ...(compact
      ? { notation: 'compact' as const, minimumFractionDigits: 0, maximumFractionDigits: 1 }
      : { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  });

/** '1,240'. With `compact`, from 10,000 up: '12.4K', '1.2M', '10B', '3.5T'. Below 10,000 it stays exact. */
export function formatCount(n: number, { compact = false }: { compact?: boolean } = {}): string {
  if (!finite(n)) return DASH;
  // -0 would print '-0'
  if (n === 0) n = 0;
  if (compact && Math.abs(n) >= COMPACT_FROM) return compactCount.format(n);
  return exact.format(n);
}

/** '$1,240.00' (two decimals). A non-zero amount under a cent is '< $0.01'. With `compact`, from 10,000 up: '$12.4K'. */
export function formatMoney(n: number, { currency = 'USD', compact = false }: { currency?: string; compact?: boolean } = {}): string {
  if (!finite(n)) return DASH;
  // -0 would print '-$0.00'
  if (n === 0) n = 0;
  if (n !== 0 && Math.abs(n) < 0.005) {
    const cent = money(currency, false).format(0.01);
    return n > 0 ? `< ${cent}` : `> -${cent}`;
  }
  return money(currency, compact && Math.abs(n) >= COMPACT_FROM).format(n);
}

/** A fraction as a whole percent: 0.124 is '12%'. A small non-zero share is '< 1%'. */
export function formatPercent(fraction: number): string {
  if (!finite(fraction)) return DASH;
  // -0 would print '-0%'
  if (fraction === 0) fraction = 0;
  const whole100 = Math.round(Math.abs(fraction) * 100);
  if (fraction !== 0 && whole100 === 0) return fraction > 0 ? '< 1%' : '> -1%';
  // A share that is not full never reads 100%
  if (Math.abs(fraction) < 1 && whole100 >= 100) return fraction > 0 ? '99%' : '-99%';
  return percent.format(fraction);
}

/** Base 1024. 'B' as is; KB and MB keep one decimal under 10 ('1.5 KB') and are whole from 10; GB and TB have one decimal. */
export function formatBytes(n: number): string {
  if (!finite(n)) return DASH;
  const sign = n < 0 ? '-' : '';
  let v = Math.abs(n);
  if (v < 1024) return `${sign}${whole.format(v)} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let i = 0;
  v /= 1024;
  // Rounding can carry into the next unit ('1,023.99 KB' is '1 MB')
  while (i < units.length - 1 && (v >= 1024 || Math.round(v) >= 1024)) {
    v /= 1024;
    i += 1;
  }
  const unit = units[i];
  const text = unit === 'KB' || unit === 'MB' ? (v < 10 ? oneDecimal.format(v) : whole.format(v)) : oneDecimal.format(v);
  return `${sign}${text} ${unit}`;
}

/** '340 ms', '1.2 s', '4 min 10 s', '1 h 5 min'. */
export function formatDuration(ms: number): string {
  if (!finite(ms)) return DASH;
  const t = Math.max(0, ms);
  if (t < 999.5) return `${whole.format(t)} ms`;
  if (t < 59_950) return `${oneDecimal.format(t / 1000)} s`;
  const total = Math.round(t / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return m > 0 ? `${h} h ${m} min` : `${h} h`;
  return s > 0 ? `${m} min ${s} s` : `${m} min`;
}

export type ChangePeriod = 'day' | 'week' | 'month' | 'quarter' | 'year';
export type Change = { direction: 'up' | 'down' | 'same' | 'new' | null; text: string };

/**
 * The change line under a stat: 'Up 12% from last week', 'Down 5% from last week', 'No change from last week',
 * 'New this week' (the previous value was 0). With no previous value there is nothing to compare: direction null, no text.
 */
export function formatChange(value: number | null | undefined, previous: number | null | undefined, period: ChangePeriod = 'week'): Change {
  if (!finite(value) || !finite(previous)) return { direction: null, text: '' };
  // 'last day' and 'this day' are not English
  const from = period === 'day' ? 'yesterday' : `last ${period}`;
  const now = period === 'day' ? 'today' : `this ${period}`;
  if (value === previous) return { direction: 'same', text: `No change from ${from}` };
  if (previous === 0) return { direction: 'new', text: `New ${now}` };
  const share = formatPercent(Math.abs(value - previous) / Math.abs(previous));
  return value > previous
    ? { direction: 'up', text: `Up ${share} from ${from}` }
    : { direction: 'down', text: `Down ${share} from ${from}` };
}
