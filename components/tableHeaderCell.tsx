'use client';
import React from 'react';

interface TableHeaderCellProps{
		children: React.ReactNode;
		width?: string; // e.g., '200px', '25%', 'auto'
		minWidth?: string;
		align?: 'left' | 'center' | 'right';
		/** Marks the column the table is sorted by. Set it on the one sorted column. Leave `sort` unset on the other columns. A sort Button inside is named by its label alone, and its arrow stays. */
		sort?: 'ascending' | 'descending' | 'none';
	}

export default function TableHeaderCell({children, width, minWidth, align = 'left', sort}: TableHeaderCellProps) {
		const alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
		const widthStyle = width ? { width, minWidth: minWidth || width } : {};
		const flexClass = width ? '' : 'flex-1';

		return (
				<div
						role="columnheader"
						aria-sort={sort}
						className={`${flexClass} p-2 text-body2 text-fg-secondary ${alignClass}`}
						style={widthStyle}
				>
						{children}
				</div>
		);
};