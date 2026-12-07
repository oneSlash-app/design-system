import React from 'react';
interface TimeStampProps {
    createdAt: string | number | Date;
    /**
     * `absolute` prints 11/16/2026 Mon 14:40. `written` prints Nov 16, 2026, 2:40 PM, the date a reader sees in
     * running text and in a log. `relative` prints 2 hours ago.
     */
    dateFormat: 'absolute' | 'written' | 'relative';
    textSize?: 'small' | 'medium' | 'large';
    textColor?: 'secondary' | 'primary';
    data?: 'date-and-time' | 'date' | 'time';
    /** With `absolute` or `written`: `'24'` prints 14:40 and `'12'` prints 2:40 PM. Default `'24'` with `absolute` and `'12'` with `written`. */
    hourCycle?: '24' | '12';
    /**
     * With `absolute` or `written`: the zone the time is printed in, as an IANA name such as `'America/Los_Angeles'`.
     * Use it when the page says whose clock the times use, such as a log. Without it, the time is the reader's own.
     */
    timeZone?: string;
}
export default function TimeStamp({ createdAt, dateFormat, textSize, textColor, data, hourCycle, timeZone, }: TimeStampProps): React.JSX.Element;
export {};
