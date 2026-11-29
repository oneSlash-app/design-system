import React from 'react';
import { type ChartFormat } from '../internal/chart';
export interface LineSeries {
    /** Read after each value, so a lower-case word fits: 'opened' reads '58 opened'. The legend and the table capitalize it. */
    name: string;
    /**
     * One value per label. `null` is no data: the line breaks there, and the readout and the table say 'No data'.
     * The y axis starts at 0, so a value below 0 is drawn at 0; the readout and the table keep the value.
     */
    values: (number | null)[];
}
export interface LineChartProps {
    id?: string;
    title: string;
    /** One sentence written from the data: 'More tasks were opened than done on every day but Nov 12.' */
    summary: string;
    /** The x labels as the caller wrote them: 'Nov 14' */
    labels: string[];
    /** One or two series. The first is a solid `primary.main` line, the second a dashed `text.secondary` one. */
    series: [LineSeries] | [LineSeries, LineSeries];
    /** What is counted, after each number in the readout and the table: unit 'tasks' reads '58 tasks opened' */
    unit?: string;
    /** The table's first column, naming the labels */
    labelHeader?: string;
    format?: ChartFormat;
    /** The plot's height in px */
    height?: number;
    loading?: boolean;
    /** Shown in the plot's place when no point has a value */
    emptyText?: string;
}
/**
 * A line chart of one or two trends, drawn by ODS: one SVG path per series stretched over the plot with a
 * stroke that does not scale, and every label in HTML, so the server and the browser render the same markup.
 * A `null` breaks the line; a point with no neighbour on either side shows as a dot. The plot is one tab stop:
 * Left, Right, Home and End move the highlighted day, and the readout line under the title names every series.
 * 'Show Table' gives the exact values.
 */
export default function LineChart({ id, title, summary, labels, series, unit, labelHeader, format, height, loading, emptyText, }: LineChartProps): React.JSX.Element;
