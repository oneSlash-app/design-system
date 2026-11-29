'use client';
import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import TextField from './textField';
import IconButton from './iconButton';
import Popover from './popover';
import Calendar from './calendar';
import { Cluster } from './layout';
import { compare, formatLong, parseTyped, shortYear, toTyped } from '../internal/date';
var labelClass = 'mb-1 text-body2 text-fg-secondary';
// A date typed as MM/DD/YYYY, or picked from a Calendar in a Popover. The text stays as typed until the
// field loses focus or Enter is pressed; then it is read, and a date that is not real or not in range says why.
export default function DateField(_a) {
    var id = _a.id, label = _a.label, value = _a.value, onChange = _a.onChange, min = _a.min, max = _a.max, _b = _a.required, required = _b === void 0 ? false : _b, _c = _a.disabled, disabled = _c === void 0 ? false : _c, _d = _a.helperText, helperText = _d === void 0 ? 'MM/DD/YYYY' : _d, errorText = _a.errorText, _e = _a.calendar, calendar = _e === void 0 ? true : _e, ariaDescribedBy = _a["aria-describedby"];
    var _f = useState(value ? toTyped(value) : ''), text = _f[0], setText = _f[1];
    var _g = useState(''), ownError = _g[0], setOwnError = _g[1];
    var _h = useState(false), open = _h[0], setOpen = _h[1];
    var _j = useState(null), button = _j[0], setButton = _j[1];
    // The last value this field reported, so a value from outside can be told apart from our own
    var reported = useRef(value);
    useEffect(function () {
        if (value === reported.current)
            return;
        reported.current = value;
        setText(value ? toTyped(value) : '');
        setOwnError('');
    }, [value]);
    var report = function (next) {
        reported.current = next;
        onChange(next);
    };
    var commit = function () {
        if (!text.trim()) {
            setOwnError('');
            report('');
            return;
        }
        var day = parseTyped(text);
        var problem = !day
            ? shortYear(text) ? 'Enter the year in four digits, like 2026.' : 'Enter a real date as MM/DD/YYYY.'
            : min && compare(day, min) < 0
                ? "Choose ".concat(formatLong(min), " or later.")
                : max && compare(day, max) > 0
                    ? "Choose ".concat(formatLong(max), " or earlier.")
                    : '';
        setOwnError(problem);
        if (problem || !day) {
            report('');
            return;
        }
        setText(toTyped(day));
        report(day);
    };
    var pick = function (day) {
        setText(toTyped(day));
        setOwnError('');
        report(day);
        setOpen(false);
        button === null || button === void 0 ? void 0 : button.focus();
    };
    var shownError = errorText || ownError;
    var field = (<TextField id={id} label={calendar ? undefined : label} value={text} onChange={function (e) { return setText(e.target.value); }} onBlur={commit} onKeyDown={function (e) { if (e.key === 'Enter')
        commit(); }} required={required} disabled={disabled} error={!!shownError} errorText={shownError} helperText={helperText} autoComplete="off" aria-describedby={ariaDescribedBy}/>);
    if (!calendar)
        return field;
    return (<div className="flex flex-col w-full">
      {label && (<label htmlFor={id} className={labelClass}>
          {label}{required && <span className="text-error-text ml-0.5">*</span>}
        </label>)}
      {/* The button lines up with the input (both 40px); the helper or error text sits under the input only */}
      <Cluster gap="small" align="start">
        <div className="flex-1 min-w-0">{field}</div>
        <IconButton ref={setButton} id={"".concat(id, "-choose")} color="iconOnly" state={disabled ? 'disabled' : 'enabled'} size="large" icon={CalendarDays} ariaLabel={value ? "Choose date, ".concat(formatLong(value)) : 'Choose date'} aria-haspopup="dialog" aria-expanded={open} onClick={function () { return setOpen(function (o) { return !o; }); }}/>
      </Cluster>
      <Popover id={"".concat(id, "-popover")} anchorEl={button} open={open} onClose={function () { return setOpen(false); }} returnFocus>
        <Calendar id={"".concat(id, "-calendar")} value={value} min={min} max={max} aria-label={label || 'Choose date'} autoFocus onChange={pick}/>
      </Popover>
    </div>);
}
