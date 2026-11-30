'use client';
import React from 'react';
export default function TableCell(_a) {
    var children = _a.children, width = _a.width, minWidth = _a.minWidth, _b = _a.align, align = _b === void 0 ? 'left' : _b, _c = _a.rowHeader, rowHeader = _c === void 0 ? false : _c;
    var alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
    var widthStyle = width ? { width: width, minWidth: minWidth || width } : {};
    var flexClass = width ? '' : 'flex-1';
    return (<div role={rowHeader ? 'rowheader' : 'cell'} className={"".concat(flexClass, " p-2 text-body2 text-fg-primary border-t border-misc-divider ").concat(alignClass)} style={widthStyle}>
						{children}
				</div>);
}
;
