// Day maths on ISO day strings ('YYYY-MM-DD'). Every step goes through Date.UTC and the getUTC*
// methods, so the local time zone and its daylight-saving changes can never move a day.
// Only todayIso reads the local clock, because "today" is the user's own date.
var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export var MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
var pad = function (n, width) {
    if (width === void 0) { width = 2; }
    return String(n).padStart(width, '0');
};
function parts(iso) {
    return [Number(iso.slice(0, 4)), Number(iso.slice(5, 7)), Number(iso.slice(8, 10))];
}
/** Days in a month, `month` 1 to 12 */
export function daysInMonth(year, month) {
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
}
function iso(year, month, day) {
    return "".concat(pad(year, 4), "-").concat(pad(month), "-").concat(pad(day));
}
function fromUtc(d) {
    return iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}
function valid(year, month, day) {
    // Date.UTC reads years 0 to 99 as 1900 to 1999, and no one types a year before 1000
    if (year < 1000 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month))
        return null;
    return iso(year, month, day);
}
/** 'M/D/YYYY', 'MM/DD/YYYY' or 'YYYY-MM-DD' to an ISO day; null for any other text or a day that does not exist */
export function parseTyped(text) {
    var t = text.trim();
    var us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t);
    if (us)
        return valid(Number(us[3]), Number(us[1]), Number(us[2]));
    var isoForm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
    if (isoForm)
        return valid(Number(isoForm[1]), Number(isoForm[2]), Number(isoForm[3]));
    return null;
}
/** Whether the text is M/D/Y with a year of one to three digits, such as '11/16/26' */
export function shortYear(text) {
    return /^\d{1,2}\/\d{1,2}\/\d{1,3}$/.test(text.trim());
}
/**
 * Reads what was typed into a date field. Empty text is `{ value: '', error: null }`; text that is not a real date,
 * or is outside `min`/`max`, is `{ value: '', error: <why> }`; a good date is its ISO day, its text as MM/DD/YYYY and no error.
 */
export function readTyped(text, min, max) {
    if (!text.trim())
        return { value: '', text: '', error: null };
    var day = parseTyped(text);
    var error = !day
        ? shortYear(text) ? 'Enter the year in four digits, like 2026.' : 'Enter a real date as MM/DD/YYYY.'
        : min && compare(day, min) < 0
            ? "Choose ".concat(formatLong(min), " or later.")
            : max && compare(day, max) > 0
                ? "Choose ".concat(formatLong(max), " or earlier.")
                : null;
    if (error || !day)
        return { value: '', text: text, error: error };
    return { value: day, text: toTyped(day), error: null };
}
/** '2026-11-16' to '11/16/2026' */
export function toTyped(value) {
    var _a = parts(value), y = _a[0], m = _a[1], d = _a[2];
    return "".concat(pad(m), "/").concat(pad(d), "/").concat(pad(y, 4));
}
/** '2026-11-16' to 'Nov 16, 2026' */
export function formatLong(value) {
    var _a = parts(value), y = _a[0], m = _a[1], d = _a[2];
    return "".concat(MONTHS[m - 1], " ").concat(d, ", ").concat(y);
}
/** '2026-11-16' to 'November 2026' */
export function monthLabel(value) {
    var _a = parts(value), y = _a[0], m = _a[1];
    return "".concat(MONTH_NAMES[m - 1], " ").concat(y);
}
export function addDays(value, n) {
    var _a = parts(value), y = _a[0], m = _a[1], d = _a[2];
    return fromUtc(new Date(Date.UTC(y, m - 1, d + n)));
}
/** Moves by whole months and keeps the day, clamped to the last day of a shorter month (Jan 31 + 1 is Feb 28) */
export function addMonths(value, n) {
    var _a = parts(value), y = _a[0], m = _a[1], d = _a[2];
    var first = new Date(Date.UTC(y, m - 1 + n, 1));
    var year = first.getUTCFullYear();
    var month = first.getUTCMonth() + 1;
    return iso(year, month, Math.min(d, daysInMonth(year, month)));
}
/** ISO day strings sort as text */
export function compare(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
}
/** The user's own date, from the local clock */
export function todayIso() {
    var now = new Date();
    return iso(now.getFullYear(), now.getMonth() + 1, now.getDate());
}
/** 0 for Sunday to 6 for Saturday */
export function weekday(value) {
    var _a = parts(value), y = _a[0], m = _a[1], d = _a[2];
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
/** The month of `value` as weeks from Sunday to Saturday; `null` for the cells outside the month */
export function monthGrid(value) {
    var _a = parts(value), y = _a[0], m = _a[1];
    var lead = weekday(iso(y, m, 1));
    var total = daysInMonth(y, m);
    var cells = Array(lead).fill(null);
    for (var d = 1; d <= total; d++)
        cells.push(iso(y, m, d));
    while (cells.length % 7)
        cells.push(null);
    var weeks = [];
    for (var i = 0; i < cells.length; i += 7)
        weeks.push(cells.slice(i, i + 7));
    return weeks;
}
/** Whether `value` is within `min` and `max` (either may be missing) */
export function inRange(value, min, max) {
    return !(min && compare(value, min) < 0) && !(max && compare(value, max) > 0);
}
