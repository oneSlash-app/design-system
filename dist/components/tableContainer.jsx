'use client';
import React from 'react';
import { focusRing } from './sharedStyles';
export default function TableContainer(_a) {
    var children = _a.children, ariaLabel = _a["aria-label"], minWidth = _a.minWidth;
    if (ariaLabel) {
        return (<div role="region" aria-label={ariaLabel} tabIndex={0} className={"relative w-full overflow-x-auto rounded-control ".concat(focusRing)}>
								<div role="table" aria-label={ariaLabel} className="w-full" style={minWidth ? { minWidth: minWidth } : undefined}>
										{children}
								</div>
						</div>);
    }
    return (<div role="table" className="relative w-full overflow-x-auto">
						{children}
				</div>);
}
;
