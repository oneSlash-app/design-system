import React from 'react';
interface TimeStampProps {
    createdAt: string | number | Date;
    dateFormat: 'absolute' | 'relative';
    textSize?: 'small' | 'medium' | 'large';
    textColor?: 'secondary' | 'primary';
    data?: 'date-and-time' | 'date' | 'time';
    /** With `absolute`: `'24'` prints 14:40 and `'12'` prints 2:40 PM. Default `'24'`. */
    hourCycle?: '24' | '12';
}
export default function TimeStamp({ createdAt, dateFormat, textSize, textColor, data, hourCycle, }: TimeStampProps): React.JSX.Element;
export {};
