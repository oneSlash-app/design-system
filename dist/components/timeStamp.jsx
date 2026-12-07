'use client';
import React from 'react';
export default function TimeStamp(_a) {
    var createdAt = _a.createdAt, dateFormat = _a.dateFormat, _b = _a.textSize, textSize = _b === void 0 ? 'small' : _b, _c = _a.textColor, textColor = _c === void 0 ? 'secondary' : _c, _d = _a.data, data = _d === void 0 ? 'date-and-time' : _d, hourCycle = _a.hourCycle, timeZone = _a.timeZone;
    var cycle = hourCycle !== null && hourCycle !== void 0 ? hourCycle : (dateFormat === 'written' ? '12' : '24');
    var daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    // The date's parts on the reader's clock, or on the clock of `timeZone`
    var partsOf = function (date) {
        if (!timeZone) {
            return { year: date.getFullYear(), month: date.getMonth(), day: date.getDate(), weekday: date.getDay(), hours: date.getHours(), minutes: date.getMinutes() };
        }
        var parts = new Intl.DateTimeFormat('en-US', {
            timeZone: timeZone,
            hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', minute: 'numeric',
        }).formatToParts(date);
        var part = function (type) { var _a, _b; return (_b = (_a = parts.find(function (p) { return p.type === type; })) === null || _a === void 0 ? void 0 : _a.value) !== null && _b !== void 0 ? _b : ''; };
        return { year: Number(part('year')), month: Number(part('month')) - 1, day: Number(part('day')), weekday: daysOfWeek.indexOf(part('weekday')), hours: Number(part('hour')), minutes: Number(part('minute')) };
    };
    // absolute timestamp
    var absoluteTimeStamp = function (createdAt) {
        var date = partsOf(new Date(createdAt));
        var month = (date.month + 1).toString().padStart(2, '0');
        var day = date.day.toString().padStart(2, '0');
        var year = date.year;
        var hours = date.hours;
        var minutes = date.minutes;
        var formattedHours = hours.toString().padStart(2, '0');
        var formattedMinutes = minutes.toString().padStart(2, '0');
        var dayOfWeek = daysOfWeek[date.weekday];
        var dateString = "".concat(month, "/").concat(day, "/").concat(year, " ").concat(dayOfWeek);
        var timeString = cycle === '12'
            ? "".concat(hours % 12 || 12, ":").concat(formattedMinutes, " ").concat(hours < 12 ? 'AM' : 'PM')
            : "".concat(formattedHours, ":").concat(formattedMinutes);
        if (data === 'date') {
            return dateString;
        }
        else if (data === 'time') {
            return timeString;
        }
        else {
            return "".concat(dateString, " ").concat(timeString);
        }
    };
    // written timestamp: Nov 16, 2026, 2:40 PM
    var writtenTimeStamp = function (createdAt) {
        var date = partsOf(new Date(createdAt));
        var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        var hours = date.hours;
        var minutes = date.minutes.toString().padStart(2, '0');
        var dateString = "".concat(months[date.month], " ").concat(date.day, ", ").concat(date.year);
        var timeString = cycle === '12'
            ? "".concat(hours % 12 || 12, ":").concat(minutes, " ").concat(hours < 12 ? 'AM' : 'PM')
            : "".concat(hours.toString().padStart(2, '0'), ":").concat(minutes);
        if (data === 'date')
            return dateString;
        if (data === 'time')
            return timeString;
        return "".concat(dateString, ", ").concat(timeString);
    };
    // relative timestamp
    var relativeTimeStamp = function (createdAt) {
        var date = new Date(createdAt);
        var now = new Date();
        var diff = now.getTime() - date.getTime();
        var seconds = Math.floor(diff / 1000);
        var minutes = Math.floor(seconds / 60);
        var hours = Math.floor(minutes / 60);
        var days = Math.floor(hours / 24);
        var weeks = Math.floor(days / 7);
        var months = Math.floor(days / 30);
        var years = Math.floor(days / 365);
        // Date-based relativity (years, months, weeks, days)
        if (data === 'date') {
            if (years > 0) {
                return "".concat(years, " year").concat(years > 1 ? 's' : '', " ago");
            }
            else if (months > 0) {
                return "".concat(months, " month").concat(months > 1 ? 's' : '', " ago");
            }
            else if (weeks > 0) {
                return "".concat(weeks, " week").concat(weeks > 1 ? 's' : '', " ago");
            }
            else if (days > 0) {
                return "".concat(days, " day").concat(days > 1 ? 's' : '', " ago");
            }
            else {
                return 'today';
            }
        }
        // Time-based relativity (hours, minutes, seconds)
        if (data === 'time') {
            if (hours > 0) {
                return "".concat(hours, " hour").concat(hours > 1 ? 's' : '', " ago");
            }
            else if (minutes > 0) {
                return "".concat(minutes, " minute").concat(minutes > 1 ? 's' : '', " ago");
            }
            else {
                return 'just now';
            }
        }
        // Default: date-and-time (full relativity)
        if (years > 0) {
            return "".concat(years, " year").concat(years > 1 ? 's' : '', " ago");
        }
        else if (months > 0) {
            return "".concat(months, " month").concat(months > 1 ? 's' : '', " ago");
        }
        else if (weeks > 0) {
            return "".concat(weeks, " week").concat(weeks > 1 ? 's' : '', " ago");
        }
        else if (days > 0) {
            return "".concat(days, " day").concat(days > 1 ? 's' : '', " ago");
        }
        else if (hours > 0) {
            return "".concat(hours, " hour").concat(hours > 1 ? 's' : '', " ago");
        }
        else if (minutes > 0) {
            return "".concat(minutes, " minute").concat(minutes > 1 ? 's' : '', " ago");
        }
        else {
            return 'just now';
        }
    };
    var timeStamp = dateFormat === 'absolute'
        ? absoluteTimeStamp(createdAt)
        : dateFormat === 'written' ? writtenTimeStamp(createdAt) : relativeTimeStamp(createdAt);
    // Determine text size class
    var sizeClass = textSize === 'medium' ? 'text-body2' : textSize === 'large' ? 'text-body1' : 'text-caption';
    // Determine text color classes
    var colorClass = textColor === 'primary'
        ? 'text-fg-primary'
        : 'text-fg-secondary';
    return (
    // Relative times differ between server and client render, which is expected
    <time dateTime={isNaN(new Date(createdAt).getTime()) ? undefined : new Date(createdAt).toISOString()} className={"block ".concat(sizeClass, " ").concat(colorClass)} suppressHydrationWarning>
            {timeStamp}
        </time>);
}
;
