import React from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import Skeleton from './skeleton';
import { formatBytes, formatChange, formatCount, formatDuration, formatMoney, formatPercent, } from './formatNumber';
/**
 * One headline number: a label, the number, how it changed and an optional note. From 10,000 up a count or an amount
 * shows in its short form ('1.2M') and the exact number is in hidden text, so a screen reader hears '1,234,567'.
 * The change line is never colored: more is not good or bad by itself. A row of tiles is `<Grid compact columns={4}>`.
 */
export default function StatTile(_a) {
    var label = _a.label, value = _a.value, _b = _a.format, format = _b === void 0 ? 'count' : _b, _c = _a.currency, currency = _c === void 0 ? 'USD' : _c, unit = _a.unit, previous = _a.previous, _d = _a.period, period = _d === void 0 ? 'week' : _d, caption = _a.caption, _e = _a.loading, loading = _e === void 0 ? false : _e, _f = _a.size, size = _f === void 0 ? 'default' : _f, id = _a.id;
    // The default number is h5 at every width, so four tiles across keep '2 h 24 min' on one line
    var valueSize = size === 'large' ? 'text-h4 md:text-h3' : 'text-h5';
    // A line keeps its height while it loads, so the tile does not jump
    var valueLine = size === 'large' ? 'min-h-[2.5625rem] md:min-h-[3.625rem]' : 'min-h-[1.8125rem]';
    var shown = null;
    var exact = null;
    if (value !== null) {
        switch (format) {
            case 'money':
                exact = formatMoney(value, { currency: currency });
                shown = formatMoney(value, { currency: currency, compact: true });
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
    var compact = shown !== null && exact !== null && shown !== exact;
    var change = loading ? null : formatChange(value, previous, period, { as: format === 'percent' ? 'points' : 'relative' });
    // The tile shows 'pts', which a screen reader may spell out, so it hears 'percentage points' in words
    var spoken = change === null || change === void 0 ? void 0 : change.text.replace(/ (pts?) /, function (_, pts) { return (pts === 'pt' ? ' percentage point ' : ' percentage points '); });
    return (<dl id={id} aria-busy={loading || undefined} className="flex min-w-0 flex-col gap-1">
      <dt className="text-caption text-fg-secondary">{label}</dt>
      <dd className={"flex items-center ".concat(valueLine)}>
        {loading ? (<Skeleton width="medium" label={"Loading ".concat(label)}/>) : shown === null ? (<span className="text-body1 text-fg-secondary">No data yet</span>) : (<span className={"min-w-0 break-words font-mono tabular-nums text-fg-primary ".concat(valueSize)}>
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
