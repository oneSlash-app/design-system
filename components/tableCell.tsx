'use client';
import React, { useContext } from 'react';
import { TableStackContext } from '../internal/table';

export interface TableCellProps{
		children: React.ReactNode;
		width?: string; // e.g., '200px', '25%', 'auto'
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

export default function TableCell({children, width, minWidth, align = 'left', rowHeader = false, label, lead = false}: TableCellProps) {
		const stack = useContext(TableStackContext);
		const alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
		const widthStyle = width ? { width, minWidth: minWidth || width } : {};
		const flexClass = width ? '' : 'flex-1';

		if (stack) {
				// Stacked under 640px: the cell drops its own width, line and side padding, and takes the last column of
				// the row's grid. A row of Buttons packed to the end (`Cluster justify="end"`) starts at the start edge, and a
				// Button alone in the cell keeps its own width.
				const stacked = lead
						? 'max-sm:col-start-1 max-sm:[grid-row:1/span_12] max-sm:!w-auto max-sm:!min-w-0 max-sm:border-t-0 max-sm:py-1 max-sm:pl-0 max-sm:pr-3'
						: `max-sm:col-[-2/-1] max-sm:!w-auto max-sm:!min-w-0 max-sm:border-t-0 max-sm:px-0 max-sm:py-1 max-sm:text-left max-sm:[&>*]:justify-start max-sm:[&>button]:w-fit max-sm:[&>a]:w-fit${label ? ' max-sm:flex max-sm:items-baseline max-sm:gap-2' : ''}`;
				return (
						<div
								role={rowHeader ? 'rowheader' : 'cell'}
								className={`${flexClass} p-2 text-body2 text-fg-primary border-t border-misc-divider ${alignClass} ${stacked}`}
								style={widthStyle}
						>
								{label && !lead ? (
										<>
												<span aria-hidden="true" className="hidden w-[5.25rem] shrink-0 text-fg-secondary max-sm:block">{label}</span>
												<div className="min-w-0 max-sm:flex-1">{children}</div>
										</>
								) : children}
						</div>
				);
		}

		return (
				<div
						role={rowHeader ? 'rowheader' : 'cell'}
						className={`${flexClass} p-2 text-body2 text-fg-primary border-t border-misc-divider ${alignClass}`}
						style={widthStyle}
				>
						{children}
				</div>
		);
};