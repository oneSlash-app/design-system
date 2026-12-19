'use client';
import React from 'react';
export default function TableHeaderCell(_a) {
    var children = _a.children, width = _a.width, minWidth = _a.minWidth, _b = _a.align, align = _b === void 0 ? 'left' : _b, sort = _a.sort, highlighted = _a.highlighted;
    var alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
    var widthStyle = width ? { width: width, minWidth: minWidth || width } : {};
    var flexClass = width ? '' : 'flex-1';
    var fill = highlighted === undefined ? '' : " transition-colors motion-reduce:transition-none".concat(highlighted ? ' bg-background-accent200' : '');
    var textClass = highlighted ? 'text-fg-primary' : 'text-fg-secondary';
    return (<div role="columnheader" aria-sort={sort} className={"".concat(flexClass, " p-2 text-body2 ").concat(textClass, " ").concat(alignClass).concat(fill)} style={widthStyle}>
						{children}
				</div>);
}
;
