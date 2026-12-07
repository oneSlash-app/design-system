import React from 'react';
export interface TableCellProps {
    children: React.ReactNode;
    width?: string;
    minWidth?: string;
    align?: 'left' | 'center' | 'right';
    /** Makes the cell its row's header, such as a feature name in the first column of a comparison: `role="rowheader"` in place of `role="cell"`. A screen reader then reads it with each cell of the row. */
    rowHeader?: boolean;
    /**
     * Only in a table with `stackOnPhone`: the column's name, drawn before the value while the row is stacked,
     * such as `label="Created"`. Write the same words as the column's `TableHeaderCell`. It is hidden from a
     * screen reader, which reads the header itself. The row's name, a cell with a named control and the action
     * cell need none.
     */
    label?: string;
    /**
     * Only in a table with `stackOnPhone`: marks a picture cell (an icon, a logo or a face) written first in its
     * row. While the row is stacked it stays at the start and the other cells stack beside it. Default false.
     */
    lead?: boolean;
}
export default function TableCell({ children, width, minWidth, align, rowHeader, label, lead }: TableCellProps): React.JSX.Element;
