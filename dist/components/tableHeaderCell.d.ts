import React from 'react';
interface TableHeaderCellProps {
    children: React.ReactNode;
    width?: string;
    minWidth?: string;
    align?: 'left' | 'center' | 'right';
    /** Marks the column the table is sorted by. Set it on the one sorted column. Leave `sort` unset on the other columns. A sort Button inside is named by its label alone, and its arrow stays. */
    sort?: 'ascending' | 'descending' | 'none';
    /** Fills the cell, so a whole column stands out, and turns its words primary. Set it on every cell of the column, and on its `TableCell`s. Pass false, not nothing, on the cells that can lose the fill, so the change fades (off for a reader who asks for less motion). A sort Button inside keeps its own primary words. Default unset: no fill and no fade. */
    highlighted?: boolean;
}
export default function TableHeaderCell({ children, width, minWidth, align, sort, highlighted }: TableHeaderCellProps): React.JSX.Element;
export {};
