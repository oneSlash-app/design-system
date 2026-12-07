'use client';
import React, { useContext } from 'react';
import { TableStackContext } from '../internal/table';

interface TableRowProps{
		children: React.ReactNode;
	}
	
export default function TableRow({children}: TableRowProps) {
		const stack = useContext(TableStackContext);
		if (!stack) {
				return (
						<div role="row" className="flex w-full">
								{children}
						</div>
				);
		}

		// Stacked under 640px: one column, or two when a cell is marked `lead` (the picture, then everything else).
		// One line sits between rows, in place of the line on each cell.
		const hasLead = React.Children.toArray(children).some((child) => React.isValidElement<{ lead?: boolean }>(child) && child.props.lead === true);
		return (
				<div role="row" className={`flex w-full max-sm:grid max-sm:px-2 max-sm:py-2 max-sm:border-t max-sm:border-misc-divider ${hasLead ? 'max-sm:grid-cols-[auto_minmax(0,1fr)]' : 'max-sm:grid-cols-1'}`}>
						{children}
				</div>
		);
};