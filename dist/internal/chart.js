// Pure helpers behind BarChart and LineChart: the y ticks, which x labels to print, the keys that move
// the highlighted point, a line's SVG path and the number text. No DOM: the server and the browser
// draw the same markup.
import { formatCount, formatMoney } from '../components/formatNumber';
var MANTISSAS = [1, 2, 2.5, 5, 10];
// Float steps (0.1 * 3) would print '0.30000000000000004'
var clean = function (n) { return Number(n.toPrecision(12)); };
/**
 * The y ticks from 0: round steps of 1, 2, 2.5 or 5 × 10ⁿ, the last tick at or above `max`, 3 to 5 ticks.
 * `max` 0 (or below, or not a number) gives `[0, 1]`. With `integer` (counts) the step is a whole number of
 * at least 1, so max 1 gives `[0, 1]`, max 2 `[0, 1, 2]` and max 10 `[0, 5, 10]`.
 */
export function niceTicks(max, count, _a) {
    if (count === void 0) { count = 4; }
    var _b = _a === void 0 ? {} : _a, _c = _b.integer, integer = _c === void 0 ? false : _c;
    if (!Number.isFinite(max) || max <= 0)
        return [0, 1];
    var raw = max / count;
    var power = Math.pow(10, Math.floor(Math.log10(raw)));
    var fits = function (m) { return power * m >= raw - 1e-12 && (!integer || Number.isInteger(clean(power * m))); };
    var step = integer && raw <= 1 ? 1 : clean(power * MANTISSAS.find(fits));
    var last = Math.ceil(clean(max / step));
    return Array.from({ length: last + 1 }, function (_, i) { return clean(i * step); });
}
/**
 * The indexes of the x labels to print: the first, the last and every `ceil(n / most)`th. When the run
 * misses the last, the last replaces the run's final label: it is right-aligned and takes up to a step of
 * room, so beside a label less than a step away it would always overlap.
 */
export function labelEvery(n, most) {
    if (most === void 0) { most = 6; }
    if (n <= 0)
        return [];
    var step = Math.ceil(n / most);
    var out = [];
    for (var i = 0; i < n; i += step)
        out.push(i);
    var last = n - 1;
    // The run starts at 0, so it can only miss the last when it has more than one label
    if (out[out.length - 1] !== last)
        out[out.length - 1] = last;
    return out;
}
/**
 * The point a key moves to: Left and Right by one with no wrap, Home the first, End the last. Any other key
 * keeps `current`. `current` -1 is no point yet: Right and Home start at the first, Left and End at the last.
 */
export function nextPoint(key, current, count) {
    if (count <= 0)
        return current;
    var lastIndex = count - 1;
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
var short = function (n) { return String(Math.round(n * 100) / 100); };
/** The x of point `i` of `n` in a 0 to 100 box. One point sits in the middle. */
export var pointX = function (i, n) { return (n <= 1 ? 50 : (i / (n - 1)) * 100); };
/**
 * An SVG `d` in a 0 to 100 box, 0 at the bottom and `top` at the top. Each run of values starts with `M`, so a
 * `null` breaks the line. The axis starts at 0, so a value below 0 is drawn at 0 and never below the plot.
 */
export function linePath(values, top) {
    var d = '';
    var drawing = false;
    values.forEach(function (v, i) {
        if (v === null || !Number.isFinite(v)) {
            drawing = false;
            return;
        }
        var y = 100 - (top > 0 ? (Math.max(0, v) / top) * 100 : 0);
        d += "".concat(drawing ? 'L' : 'M').concat(short(pointX(i, values.length)), " ").concat(short(y));
        drawing = true;
    });
    return d;
}
/** A tick: compact from 10,000 up ('12.4K', '$12.4K'), else exact. */
export function axisText(n, format) {
    if (format === void 0) { format = 'count'; }
    return format === 'money' ? formatMoney(n, { compact: true }) : formatCount(n, { compact: true });
}
/** The exact value with its unit, for the readout and the table: '1,234,567 comments', '$18.40', 'No data'. */
export function exactText(n, format, unit) {
    if (format === void 0) { format = 'count'; }
    if (n === null || !Number.isFinite(n))
        return 'No data';
    var text = format === 'money' ? formatMoney(n) : formatCount(n);
    return unit ? "".concat(text, " ").concat(unit) : text;
}
/**
 * A point of named series in words, each value's exact text before its name: 'Nov 14: 58 opened, 41 done'.
 * A gap in one series reads 'No data for done'; a point with no value in any series reads 'Nov 14: No data'.
 */
export function seriesReadout(label, points, format, unit) {
    if (format === void 0) { format = 'count'; }
    var has = function (v) { return v !== null && Number.isFinite(v); };
    if (!points.some(function (p) { return has(p.value); }))
        return "".concat(label, ": No data");
    var parts = points.map(function (p) { return (has(p.value) ? "".concat(exactText(p.value, format, unit), " ").concat(p.name) : "No data for ".concat(p.name)); });
    return "".concat(label, ": ").concat(parts.join(', '));
}
