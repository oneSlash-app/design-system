var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
// Number formatting for counts, money, shares, sizes, durations and change lines.
// One fixed locale ('en-US') so a server and a browser print the same string and nothing mismatches on hydration.
var LOCALE = 'en-US';
var COMPACT_FROM = 10000;
var DASH = '–';
var finite = function (n) { return typeof n === 'number' && Number.isFinite(n); };
var exact = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 20 });
var whole = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
var oneDecimal = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });
var compactCount = new Intl.NumberFormat(LOCALE, { notation: 'compact', maximumFractionDigits: 1 });
var percent = new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 0 });
var money = function (currency, compact) {
    return new Intl.NumberFormat(LOCALE, __assign({ style: 'currency', currency: currency }, (compact
        ? { notation: 'compact', minimumFractionDigits: 0, maximumFractionDigits: 1 }
        : { minimumFractionDigits: 2, maximumFractionDigits: 2 })));
};
/** '1,240'. With `compact`, from 10,000 up: '12.4K', '1.2M', '10B', '3.5T'. Below 10,000 it stays exact. */
export function formatCount(n, _a) {
    var _b = _a === void 0 ? {} : _a, _c = _b.compact, compact = _c === void 0 ? false : _c;
    if (!finite(n))
        return DASH;
    // -0 would print '-0'
    if (n === 0)
        n = 0;
    if (compact && Math.abs(n) >= COMPACT_FROM)
        return compactCount.format(n);
    return exact.format(n);
}
/** '$1,240.00' (two decimals). A non-zero amount under a cent is '< $0.01'. With `compact`, from 10,000 up: '$12.4K'. */
export function formatMoney(n, _a) {
    var _b = _a === void 0 ? {} : _a, _c = _b.currency, currency = _c === void 0 ? 'USD' : _c, _d = _b.compact, compact = _d === void 0 ? false : _d;
    if (!finite(n))
        return DASH;
    // -0 would print '-$0.00'
    if (n === 0)
        n = 0;
    if (n !== 0 && Math.abs(n) < 0.005) {
        var cent = money(currency, false).format(0.01);
        return n > 0 ? "< ".concat(cent) : "> -".concat(cent);
    }
    return money(currency, compact && Math.abs(n) >= COMPACT_FROM).format(n);
}
/** A fraction as a whole percent: 0.124 is '12%'. A small non-zero share is '< 1%'. */
export function formatPercent(fraction) {
    if (!finite(fraction))
        return DASH;
    // -0 would print '-0%'
    if (fraction === 0)
        fraction = 0;
    var whole100 = Math.round(Math.abs(fraction) * 100);
    if (fraction !== 0 && whole100 === 0)
        return fraction > 0 ? '< 1%' : '> -1%';
    // A share that is not full never reads 100%
    if (Math.abs(fraction) < 1 && whole100 >= 100)
        return fraction > 0 ? '99%' : '-99%';
    return percent.format(fraction);
}
/** Base 1024. 'B' as is; KB and MB keep one decimal under 10 ('1.5 KB') and are whole from 10; GB and TB have one decimal. */
export function formatBytes(n) {
    if (!finite(n))
        return DASH;
    var sign = n < 0 ? '-' : '';
    var v = Math.abs(n);
    if (v < 1024)
        return "".concat(sign).concat(whole.format(v), " B");
    var units = ['KB', 'MB', 'GB', 'TB'];
    var i = 0;
    v /= 1024;
    // Rounding can carry into the next unit ('1,023.99 KB' is '1 MB')
    while (i < units.length - 1 && (v >= 1024 || Math.round(v) >= 1024)) {
        v /= 1024;
        i += 1;
    }
    var unit = units[i];
    var text = unit === 'KB' || unit === 'MB' ? (v < 10 ? oneDecimal.format(v) : whole.format(v)) : oneDecimal.format(v);
    return "".concat(sign).concat(text, " ").concat(unit);
}
/** '340 ms', '1.2 s', '4 min 10 s', '1 h 5 min'. */
export function formatDuration(ms) {
    if (!finite(ms))
        return DASH;
    var t = Math.max(0, ms);
    if (t < 999.5)
        return "".concat(whole.format(t), " ms");
    if (t < 59950)
        return "".concat(oneDecimal.format(t / 1000), " s");
    var total = Math.round(t / 1000);
    var h = Math.floor(total / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;
    if (h > 0)
        return m > 0 ? "".concat(h, " h ").concat(m, " min") : "".concat(h, " h");
    return s > 0 ? "".concat(m, " min ").concat(s, " s") : "".concat(m, " min");
}
/**
 * The change line under a stat: 'Up 12% from last week', 'Down 5% from last week', 'No change from last week',
 * 'New this week' (the previous value was 0). With no previous value there is nothing to compare: direction null, no text.
 */
export function formatChange(value, previous, period) {
    if (period === void 0) { period = 'week'; }
    if (!finite(value) || !finite(previous))
        return { direction: null, text: '' };
    // 'last day' and 'this day' are not English
    var from = period === 'day' ? 'yesterday' : "last ".concat(period);
    var now = period === 'day' ? 'today' : "this ".concat(period);
    if (value === previous)
        return { direction: 'same', text: "No change from ".concat(from) };
    if (previous === 0)
        return { direction: 'new', text: "New ".concat(now) };
    var share = formatPercent(Math.abs(value - previous) / Math.abs(previous));
    return value > previous
        ? { direction: 'up', text: "Up ".concat(share, " from ").concat(from) }
        : { direction: 'down', text: "Down ".concat(share, " from ").concat(from) };
}
