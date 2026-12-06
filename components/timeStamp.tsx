'use client';
import React from 'react';

interface TimeStampProps{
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
  
export default function TimeStamp({
    createdAt,
    dateFormat,
    textSize = 'small',
    textColor = 'secondary',
    data = 'date-and-time',
    hourCycle,
}: TimeStampProps) {
    const cycle = hourCycle ?? (dateFormat === 'written' ? '12' : '24');

    // absolute timestamp
    const absoluteTimeStamp = (createdAt: string | number | Date): string => {
        const date = new Date(createdAt);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        const year = date.getFullYear();
        const hours = date.getHours();
        const minutes = date.getMinutes();
        const formattedHours = hours.toString().padStart(2, '0');
        const formattedMinutes = minutes.toString().padStart(2, '0');
        const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const dayOfWeek = daysOfWeek[date.getDay()];

        const dateString = `${month}/${day}/${year} ${dayOfWeek}`;
        const timeString = cycle === '12'
            ? `${hours % 12 || 12}:${formattedMinutes} ${hours < 12 ? 'AM' : 'PM'}`
            : `${formattedHours}:${formattedMinutes}`;

        if (data === 'date') {
            return dateString;
        } else if (data === 'time') {
            return timeString;
        } else {
            return `${dateString} ${timeString}`;
        }
    };

    // written timestamp: Nov 16, 2026, 2:40 PM
    const writtenTimeStamp = (createdAt: string | number | Date): string => {
        const date = new Date(createdAt);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const dateString = `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
        const timeString = cycle === '12'
            ? `${hours % 12 || 12}:${minutes} ${hours < 12 ? 'AM' : 'PM'}`
            : `${hours.toString().padStart(2, '0')}:${minutes}`;
        if (data === 'date') return dateString;
        if (data === 'time') return timeString;
        return `${dateString}, ${timeString}`;
    };

    // relative timestamp
    const relativeTimeStamp = (createdAt: string | number | Date): string => {
        const date = new Date(createdAt);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        const weeks = Math.floor(days / 7);
        const months = Math.floor(days / 30);
        const years = Math.floor(days / 365);

        // Date-based relativity (years, months, weeks, days)
        if (data === 'date') {
            if (years > 0) {
                return `${years} year${years > 1 ? 's' : ''} ago`;
            } else if (months > 0) {
                return `${months} month${months > 1 ? 's' : ''} ago`;
            } else if (weeks > 0) {
                return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
            } else if (days > 0) {
                return `${days} day${days > 1 ? 's' : ''} ago`;
            } else {
                return 'today';
            }
        }

        // Time-based relativity (hours, minutes, seconds)
        if (data === 'time') {
            if (hours > 0) {
                return `${hours} hour${hours > 1 ? 's' : ''} ago`;
            } else if (minutes > 0) {
                return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
            } else {
                return 'just now';
            }
        }

        // Default: date-and-time (full relativity)
        if (years > 0) {
            return `${years} year${years > 1 ? 's' : ''} ago`;
        } else if (months > 0) {
            return `${months} month${months > 1 ? 's' : ''} ago`;
        } else if (weeks > 0) {
            return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
        } else if (days > 0) {
            return `${days} day${days > 1 ? 's' : ''} ago`;
        } else if (hours > 0) {
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else if (minutes > 0) {
            return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        } else {
            return 'just now';
        }
    };
    
    const timeStamp = dateFormat === 'absolute'
        ? absoluteTimeStamp(createdAt)
        : dateFormat === 'written' ? writtenTimeStamp(createdAt) : relativeTimeStamp(createdAt);

    // Determine text size class
    const sizeClass = textSize === 'medium' ? 'text-body2' : textSize === 'large' ? 'text-body1' : 'text-caption';

    // Determine text color classes
    const colorClass = textColor === 'primary'
        ? 'text-fg-primary'
        : 'text-fg-secondary';

    return (
        // Relative times differ between server and client render, which is expected
        <time dateTime={isNaN(new Date(createdAt).getTime()) ? undefined : new Date(createdAt).toISOString()} className={`block ${sizeClass} ${colorClass}`} suppressHydrationWarning>
            {timeStamp}
        </time>
    );
};