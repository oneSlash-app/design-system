'use client';
import React, { useId } from 'react';
import { formatCount, formatPercent } from './formatNumber';
/**
 * A meter: how much of a limit is used. It is not a task progress bar and not a spinner. The bar turns to a
 * warning near the limit and to an error at it, and says so in words, never by color alone.
 */
export default function Progress(_a) {
    var label = _a.label, value = _a.value, max = _a.max, valueText = _a.valueText, unit = _a.unit, _b = _a.kind, kind = _b === void 0 ? 'limit' : _b, _c = _a.warnAt, warnAt = _c === void 0 ? 0.8 : _c, _d = _a.hideLabel, hideLabel = _d === void 0 ? false : _d, _e = _a.size, size = _e === void 0 ? 'medium' : _e, id = _a.id, describedBy = _a["aria-describedby"];
    var autoId = useId();
    var labelId = "".concat(id !== null && id !== void 0 ? id : autoId, "-label");
    var withUnit = function (text) { return (unit ? "".concat(text, " ").concat(unit) : text); };
    var rowClasses = "flex items-baseline justify-between gap-2 text-body2".concat(hideLabel ? ' sr-only' : '');
    if (max === null) {
        var text_1 = valueText !== null && valueText !== void 0 ? valueText : "".concat(withUnit(formatCount(value)), ", no limit");
        return (
        // No meter here, so there is nothing for aria-describedby to describe: it is ignored
        <div id={id} className="w-full">
        <div className={rowClasses}>
          <span className="text-fg-primary">{label}</span>
          <span className="text-fg-secondary">{text_1}</span>
        </div>
      </div>);
    }
    var fraction = max > 0 ? value / max : value > 0 ? 1 : 0;
    var now = Math.min(max, Math.max(0, value));
    var status = kind === 'share' ? 'primary' : fraction >= 1 ? 'error' : fraction >= warnAt ? 'warning' : 'primary';
    var share = kind === 'share';
    var text = valueText !== null && valueText !== void 0 ? valueText : (share ? withUnit("".concat(formatPercent(max > 0 ? value / max : 0), ", ").concat(formatCount(value))) : withUnit("".concat(formatCount(value), " of ").concat(formatCount(max))));
    var suffix = share ? '' : status === 'error' ? (value > max ? ', over the limit' : ', at the limit') : status === 'warning' ? ', almost at the limit' : '';
    var statusWords = { error: 'Limit reached', warning: 'Almost at the limit', primary: '' }[status];
    var bar = { error: 'bg-error-main', warning: 'bg-warning-fill', primary: 'bg-accent-main' }[status];
    var wordColor = { error: 'text-error-text', warning: 'text-warning-text', primary: '' }[status];
    var percent = Math.min(100, Math.max(0, fraction * 100));
    return (
    // The wrapper is the meter: a meter's children are presentational, so a reader that supports the role says the
    // name and value text once, and one that does not reads the visible words
    <div id={id} role="meter" aria-labelledby={labelId} aria-valuemin={0} aria-valuenow={now} aria-valuemax={max} aria-valuetext={"".concat(text).concat(suffix)} aria-describedby={describedBy} className="w-full">
      <div className={rowClasses}>
        <span id={labelId} className="text-fg-primary">{label}</span>
        <span className="text-fg-secondary">
          {text}
          {statusWords && <span className={"ml-1 ".concat(wordColor)}>{statusWords}</span>}
        </span>
      </div>
      <div className={"".concat(hideLabel ? '' : 'mt-1 ', "w-full overflow-hidden rounded-full bg-fg-primary/10 ").concat(size === 'small' ? 'h-1' : 'h-[6px]')}>
        <div className={"h-full rounded-full ".concat(bar, " transition-[width] duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none")} style={{ width: "".concat(percent, "%") }}/>
      </div>
    </div>);
}
