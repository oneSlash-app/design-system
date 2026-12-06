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
}
export default function TimeStamp({ createdAt, dateFormat, textSize, textColor, data, hourCycle, }: TimeStampProps): React.JSX.Element;
export {};
