'use client';
import React from 'react';
import { focusRing } from './sharedStyles';
import { TableStackContext } from '../internal/table';

interface TableContainerProps{
		children: React.ReactNode;
		/** Names the table. Name it when it can overflow; a named table is a Tab stop. With a name the table sits in a scrollable `role="region"` of the same name that a keyboard can focus and scroll, for a table wider than a phone. The table and its `TableHeader` paint no background of their own, so on a panel or in a Modal it takes the colour it sits on. The scroll box is `relative`, so hidden text inside it (a `Link` with `announceNewTab`) scrolls with the table and never widens the page. */
		'aria-label'?: string;
		/** With `aria-label`: the width the table keeps, e.g. '640px', so its columns do not squeeze and the region scrolls sideways. Ignored without a name. */
		minWidth?: string;
		/**
		 * Stacks each row's cells when the window is under 640px, so the table never scrolls sideways and a row's
		 * Button stays on the screen. Use it for a list of things with an action, each read on its own: members,
		 * keys, servers. Each cell takes its own line, in the order written, with the action last at the start edge.
		 * A `TableHeader` is then hidden from the eye only, so a screen reader still reads each cell with its
		 * column's name: give a cell that needs its header a `label`. Mark a picture cell `lead`. `minWidth` then
		 * applies from 640px up. Not for a table whose columns are compared or sorted: let that one scroll in its
		 * named region. Default false.
		 */
		stackOnPhone?: boolean;
	}
	
export default function TableContainer({children, 'aria-label': ariaLabel, minWidth, stackOnPhone = false}: TableContainerProps) {

		if (ariaLabel) {
				return (
						<div role="region" aria-label={ariaLabel} tabIndex={0} className={`relative w-full overflow-x-auto rounded-control ${focusRing}`}>
								{stackOnPhone ? (
										// The width is a variable, so it can start at the breakpoint: an inline min-width would hold on a phone too
										<div role="table" aria-label={ariaLabel} className={minWidth ? 'w-full sm:min-w-[var(--os-table-min-width)]' : 'w-full'} style={minWidth ? { '--os-table-min-width': minWidth } as React.CSSProperties : undefined}>
												<TableStackContext.Provider value={true}>{children}</TableStackContext.Provider>
										</div>
								) : (
										<div role="table" aria-label={ariaLabel} className="w-full" style={minWidth ? { minWidth } : undefined}>
												{children}
										</div>
								)}
						</div>
				);
		}

		return (
				<div role="table" className="relative w-full overflow-x-auto">
						{stackOnPhone ? <TableStackContext.Provider value={true}>{children}</TableStackContext.Provider> : children}
				</div>
		);
};
