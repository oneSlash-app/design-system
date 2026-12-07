'use client';
import React, { useContext } from 'react';
import { TableStackContext } from '../internal/table';
export default function TableHeader(_a) {
    var children = _a.children;
    // In a table that stacks on a phone the header row is hidden from the eye only, so each cell is still read with its column's name
    var stack = useContext(TableStackContext);
    return (<div role="rowgroup" className={stack ? 'max-sm:sr-only' : undefined}>
						{children}
				</div>);
}
;
