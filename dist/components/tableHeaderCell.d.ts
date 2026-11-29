import React from 'react';
interface TableHeaderCellProps {
    children: React.ReactNode;
    width?: string;
    minWidth?: string;
    align?: 'left' | 'center' | 'right';
    /** Marks the column the table is sorted by. Set it on the one sorted column. Leave `sort` unset on the other columns. A sort Button inside is named by its label alone, and its arrow stays. */
    sort?: 'ascending' | 'descending' | 'none';
}
export default function TableHeaderCell({ children, width, minWidth, align, sort }: TableHeaderCellProps): React.JSX.Element;
export {};
