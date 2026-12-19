import React from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import Skeleton from './skeleton';
import { formatBytes, formatChange, formatCount, formatDuration, formatMoney, formatPercent, } from './formatNumber';
/**
 * One headline number: a label, the number, how it changed and an optional note. From 10,000 up a count or an amount
 * shows in its short form ('1.2M') and the exact number is in hidden text, so a screen reader hears '1,234,567'.
 * The change line is never colored: more is not good or bad by itself. A row of tiles is `<Grid compact columns={4}>`.
 */
export default function StatTile({ label, value, format = 'count', currency = 'USD', unit, previous, period = 'week', caption, loading = false, size = 'default', id, }) {
    // The default number is h5 at every width, so four tiles across keep '2 h 24 min' on one line
    const valueSize = size === 'large' ? 'text-h4 md:text-h3' : 'text-h5';
    // A line keeps its height while it loads, so the tile does not jump
    const valueLine = size === 'large' ? 'min-h-[2.5625rem] md:min-h-[3.625rem]' : 'min-h-[1.8125rem]';
    let shown = null;
    let exact = null;
    if (value !== null) {
        switch (format) {
            case 'money':
                exact = formatMoney(value, { currency });
                shown = formatMoney(value, { currency, compact: true });
                break;
            case 'percent':
                shown = formatPercent(value);
                break;
            case 'bytes':
                shown = formatBytes(value);
                break;
            case 'duration':
                shown = formatDuration(value);
                break;
            default:
                exact = formatCount(value);
                shown = formatCount(value, { compact: true });
        }
    }
    const compact = shown !== null && exact !== null && shown !== exact;
    const change = loading ? null : formatChange(value, previous, period, { as: format === 'percent' ? 'points' : 'relative' });
    // The tile shows 'pts', which a screen reader may spell out, so it hears 'percentage points' in words
    const spoken = change?.text.replace(/ (pts?) /, (_, pts) => (pts === 'pt' ? ' percentage point ' : ' percentage points '));
    return (<dl id={id} aria-busy={loading || undefined} className="flex min-w-0 flex-col gap-1">
      <dt className="text-caption text-fg-secondary">{label}</dt>
      <dd className={`flex items-center ${valueLine}`}>
        {loading ? (<Skeleton width="medium" label={`Loading ${label}`}/>) : shown === null ? (<span className="text-body1 text-fg-secondary">No data yet</span>) : (<span className={`min-w-0 break-words font-mono tabular-nums text-fg-primary ${valueSize}`}>
            {compact ? (<>
                <span aria-hidden="true">{shown}</span>
                <span className="sr-only">{exact}</span>
              </>) : (shown)}
            {unit && <span className="font-sans text-body2 text-fg-secondary">{' '}{unit}</span>}
          </span>)}
      </dd>
      {loading ? (<dd className="m-0">
          <Skeleton width="large"/>
        </dd>) : (change &&
            change.direction !== null && (<dd className="m-0 flex items-center gap-1 text-body2 text-fg-secondary">
            {change.direction === 'up' && <ArrowUp aria-hidden="true" className="size-4 shrink-0"/>}
            {change.direction === 'down' && <ArrowDown aria-hidden="true" className="size-4 shrink-0"/>}
            {format === 'percent' && spoken !== change.text ? (<>
                <span aria-hidden="true">{change.text}</span>
                <span className="sr-only">{spoken}</span>
              </>) : (change.text)}
          </dd>))}
      {caption && <dd className="m-0 text-body2 text-fg-secondary">{caption}</dd>}
    </dl>);
}
