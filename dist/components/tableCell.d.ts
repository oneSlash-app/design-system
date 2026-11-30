import React from 'react';
export interface TableCellProps {
    children: React.ReactNode;
    width?: string;
    minWidth?: string;
    align?: 'left' | 'center' | 'right';
    /** Makes the cell its row's header, such as a feature name in the first column of a comparison: `role="rowheader"` in place of `role="cell"`. A screen reader then reads it with each cell of the row. */
    rowHeader?: boolean;
}
export default function TableCell({ children, width, minWidth, align, rowHeader }: TableCellProps): React.JSX.Element;
