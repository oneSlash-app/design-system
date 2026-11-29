'use client';
import React, { useId } from 'react';
import { formatCount, formatPercent } from './formatNumber';

interface ProgressProps {
  /** What is measured, e.g. "Responses". Always the meter's name, even with `hideLabel`. */
  label: string;
  /** The amount used. */
  value: number;
  /** The limit. `null` means there is no limit: the label and the text show, with no bar and no `meter` role. */
  max: number | null;
  /** The words for the amount, in place of '<value> of <max> <unit>'. */
  valueText?: string;
  /** What is counted, e.g. "responses". Goes after the numbers in the default text. */
  unit?: string;
  /**
   * `limit` (default) is how much of a limit is used: the bar turns to a warning near it and to an error at it.
   * `share` is one part of a total (`max` is the total): always the main color, no status words, and the text is
   * '42%, 1,240 responses'. A share is not a limit.
   */
  kind?: 'limit' | 'share';
  /** The share of `max` where the bar turns to a warning. Defaults to 0.8. */
  warnAt?: number;
  /** Keeps the name for a screen reader and hides the row of words, for a bar in a table cell. */
  hideLabel?: boolean;
  /** Bar thickness: 4px or 6px. */
  size?: 'small' | 'medium';
  id?: string;
  'aria-describedby'?: string;
}

/**
 * A meter: how much of a limit is used. It is not a task progress bar and not a spinner. The bar turns to a
 * warning near the limit and to an error at it, and says so in words, never by color alone.
 */
export default function Progress({
  label,
  value,
  max,
  valueText,
  unit,
  kind = 'limit',
  warnAt = 0.8,
  hideLabel = false,
  size = 'medium',
  id,
  'aria-describedby': describedBy,
}: ProgressProps) {
  const autoId = useId();
  const labelId = `${id ?? autoId}-label`;
  const withUnit = (text: string) => (unit ? `${text} ${unit}` : text);
  const rowClasses = `flex items-baseline justify-between gap-2 text-body2${hideLabel ? ' sr-only' : ''}`;

  if (max === null) {
    const text = valueText ?? `${withUnit(formatCount(value))}, no limit`;
    return (
      // No meter here, so there is nothing for aria-describedby to describe: it is ignored
      <div id={id} className="w-full">
        <div className={rowClasses}>
          <span className="text-fg-primary">{label}</span>
          <span className="text-fg-secondary">{text}</span>
        </div>
      </div>
    );
  }

  const fraction = max > 0 ? value / max : value > 0 ? 1 : 0;
  const now = Math.min(max, Math.max(0, value));
  const status = kind === 'share' ? 'primary' : fraction >= 1 ? 'error' : fraction >= warnAt ? 'warning' : 'primary';
  const share = kind === 'share';
  const text = valueText ?? (share ? withUnit(`${formatPercent(max > 0 ? value / max : 0)}, ${formatCount(value)}`) : withUnit(`${formatCount(value)} of ${formatCount(max)}`));
  const suffix = share ? '' : status === 'error' ? (value > max ? ', over the limit' : ', at the limit') : status === 'warning' ? ', almost at the limit' : '';
  const statusWords = { error: 'Limit reached', warning: 'Almost at the limit', primary: '' }[status];
  const bar = { error: 'bg-error-main', warning: 'bg-warning-main', primary: 'bg-accent-main' }[status];
  const wordColor = { error: 'text-error-text', warning: 'text-warning-text', primary: '' }[status];
  const percent = Math.min(100, Math.max(0, fraction * 100));

  return (
    // The wrapper is the meter: a meter's children are presentational, so a reader that supports the role says the
    // name and value text once, and one that does not reads the visible words
    <div
      id={id}
      role="meter"
      aria-labelledby={labelId}
      aria-valuemin={0}
      aria-valuenow={now}
      aria-valuemax={max}
      aria-valuetext={`${text}${suffix}`}
      aria-describedby={describedBy}
      className="w-full"
    >
      <div className={rowClasses}>
        <span id={labelId} className="text-fg-primary">{label}</span>
        <span className="text-fg-secondary">
          {text}
          {statusWords && <span className={`ml-1 ${wordColor}`}>{statusWords}</span>}
        </span>
      </div>
      <div
        className={`${hideLabel ? '' : 'mt-1 '}w-full overflow-hidden rounded-full bg-fg-primary/10 ${size === 'small' ? 'h-1' : 'h-[6px]'}`}
      >
        <div
          className={`h-full rounded-full ${bar} transition-[width] duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
