'use client';
import React from 'react';
export default function TableHeaderCell({ children, width, minWidth, align = 'left', sort, highlighted }) {
    const alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
    const widthStyle = width ? { width, minWidth: minWidth || width } : {};
    const flexClass = width ? '' : 'flex-1';
    const fill = highlighted === undefined ? '' : ` transition-colors motion-reduce:transition-none${highlighted ? ' bg-background-accent200' : ''}`;
    const textClass = highlighted ? 'text-fg-primary' : 'text-fg-secondary';
    return (<div role="columnheader" aria-sort={sort} className={`${flexClass} p-2 text-body2 ${textClass} ${alignClass}${fill}`} style={widthStyle}>
						{children}
				</div>);
}
;
