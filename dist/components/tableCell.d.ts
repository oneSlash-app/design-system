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
    /**
     * Fills the cell, so a whole column stands out. Set it on every cell of the column, and on its `TableHeaderCell`.
     * Pass false, not nothing, on the cells that can lose the fill, so the change fades (off for a reader who asks
     * for less motion). Plain words and a Link are fine on it. Use the primary color for words in a highlighted cell (the
     * stacked label does): the secondary color falls just under 4.5:1 on this fill in the dark theme. Default unset: no
     * fill and no fade.
     */
    highlighted?: boolean;
}
export default function TableCell({ children, width, minWidth, align, rowHeader, label, lead, highlighted }: TableCellProps): React.JSX.Element;
