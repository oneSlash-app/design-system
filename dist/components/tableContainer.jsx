'use client';
import React from 'react';
import { focusRing } from './sharedStyles';
import { TableStackContext } from '../internal/table';
export default function TableContainer({ children, 'aria-label': ariaLabel, minWidth, stackOnPhone = false }) {
    if (ariaLabel) {
        return (<div role="region" aria-label={ariaLabel} tabIndex={0} className={`relative w-full overflow-x-auto rounded-control ${focusRing}`}>
								{stackOnPhone ? (
            // The width is a variable, so it can start at the breakpoint: an inline min-width would hold on a phone too
            <div role="table" aria-label={ariaLabel} className={minWidth ? 'w-full sm:min-w-[var(--os-table-min-width)]' : 'w-full'} style={minWidth ? { '--os-table-min-width': minWidth } : undefined}>
												<TableStackContext.Provider value={true}>{children}</TableStackContext.Provider>
										</div>) : (<div role="table" aria-label={ariaLabel} className="w-full" style={minWidth ? { minWidth } : undefined}>
												{children}
										</div>)}
						</div>);
    }
    return (<div role="table" className="relative w-full overflow-x-auto">
						{stackOnPhone ? <TableStackContext.Provider value={true}>{children}</TableStackContext.Provider> : children}
				</div>);
}
;
