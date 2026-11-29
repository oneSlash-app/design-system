import React from 'react';
import { type ChartFormat } from '../internal/chart';
export interface BarChartPoint {
    /** The x label as the caller wrote it: 'Nov 14' */
    label: string;
    /** `null` is no data: no bar, and 'No data' in the readout and the table. Never drawn as 0. */
    value: number | null;
}
export interface BarChartProps {
    id?: string;
    title: string;
    /** One sentence written from the data: 'Comments rose from 40 on Nov 10 to 72 on Nov 16.' */
    summary: string;
    data: BarChartPoint[];
    /** What is counted, after the number in the readout ('58 comments') and as the table's value column */
    unit?: string;
    /** The table's first column, naming the labels. 'Date' fits days and weeks; name it for anything else ('Team'). */
    labelHeader?: string;
    format?: ChartFormat;
    /** The plot's height in px */
    height?: number;
    loading?: boolean;
    /** Shown in the plot's place when no point has a value */
    emptyText?: string;
    /** Names the plot in place of the title */
    'aria-label'?: string;
}
/**
 * A column chart of one count per day or week, drawn by ODS: HTML columns sized in percent, so the server
 * and the browser render the same markup. The y axis starts at 0 with round ticks, short on the axis and
 * exact in the readout and the table. The plot is one tab stop: Left, Right, Home and End move the
 * highlighted bar, and the readout line under the title says its value. 'Show Table' gives the exact values.
 * A 0 or a value below 0 draws no bar (the axis starts at 0); its readout and table row give the value.
 */
export default function BarChart({ id, title, summary, data, unit, labelHeader, format, height, loading, emptyText, 'aria-label': ariaLabel, }: BarChartProps): React.JSX.Element;
