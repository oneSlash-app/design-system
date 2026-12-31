import React from 'react';
export declare const plotTop = "pt-3";
export declare const labelRow = "relative mt-3 h-[1.125rem]";
export interface ChartTable {
    /** The first column names the labels; the rest name the values and are right-aligned */
    columns: string[];
    /** One row per point: the label, then the exact values as text */
    rows: string[][];
}
export interface ChartFrameProps {
    /** The base id: the figure's id, and `<id>-title`, `<id>-summary`, `<id>-table` inside */
    id: string;
    title: string;
    /** One sentence the caller writes from the data, saying what changed */
    summary: string;
    /** The highlighted point in words ('Nov 14: 58 comments'), or '' when none is chosen */
    readout: string;
    /** The longest readout, to keep its height free when it can wrap */
    readoutRoom?: string;
    loading?: boolean;
    /** No point has a value: the empty text shows in the plot's place and there is no table */
    empty?: boolean;
    emptyText: string;
    table: ChartTable;
    /** The drawing, a `role="group"` tab stop the chart builds */
    plot: React.ReactNode;
    /** The plot's drawn height in px, so the loading Skeleton keeps the chart's size */
    height: number;
    legend?: React.ReactNode;
    /** After the plot, before 'Show Table' */
    footer?: React.ReactNode;
}
export default function ChartFrame({ id, title, summary, readout, readoutRoom, loading, empty, emptyText, table, plot, height, legend, footer }: ChartFrameProps): React.JSX.Element;
