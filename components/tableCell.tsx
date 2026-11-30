'use client';
import React from 'react';

export interface TableCellProps{
		children: React.ReactNode;
		width?: string; // e.g., '200px', '25%', 'auto'
		minWidth?: string;
		align?: 'left' | 'center' | 'right';
		/** Makes the cell its row's header, such as a feature name in the first column of a comparison: `role="rowheader"` in place of `role="cell"`. A screen reader then reads it with each cell of the row. */
		rowHeader?: boolean;
	}

export default function TableCell({children, width, minWidth, align = 'left', rowHeader = false}: TableCellProps) {
		const alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
		const widthStyle = width ? { width, minWidth: minWidth || width } : {};
		const flexClass = width ? '' : 'flex-1';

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