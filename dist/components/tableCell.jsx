'use client';
import React, { useContext } from 'react';
import { TableStackContext } from '../internal/table';
export default function TableCell(_a) {
    var children = _a.children, width = _a.width, minWidth = _a.minWidth, _b = _a.align, align = _b === void 0 ? 'left' : _b, _c = _a.rowHeader, rowHeader = _c === void 0 ? false : _c, label = _a.label, _d = _a.lead, lead = _d === void 0 ? false : _d, highlighted = _a.highlighted;
    var stack = useContext(TableStackContext);
    var alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
    var widthStyle = width ? { width: width, minWidth: minWidth || width } : {};
    var flexClass = width ? '' : 'flex-1';
    var fill = highlighted === undefined ? '' : " transition-colors motion-reduce:transition-none".concat(highlighted ? ' bg-background-accent200' : '');
    if (stack) {
        // Stacked under 640px: the cell drops its own width, line and side padding, and takes the last column of
        // the row's grid. A row of Buttons packed to the end (`Cluster justify="end"`) starts at the start edge, and a
        // Button alone in the cell keeps its own width. A highlighted cell's fill reaches the row's edges, so it has room
        // around the words and they stay in line with the rows around them. False keeps the same box, so only the fill fades.
        var stacked = lead
            ? 'max-sm:col-start-1 max-sm:[grid-row:1/span_12] max-sm:!w-auto max-sm:!min-w-0 max-sm:border-t-0 max-sm:py-1 max-sm:pl-0 max-sm:pr-3'
            : "max-sm:col-[-2/-1] max-sm:!w-auto max-sm:!min-w-0 max-sm:border-t-0 ".concat(highlighted !== undefined ? 'max-sm:-mx-2 max-sm:px-2' : 'max-sm:px-0', " max-sm:py-1 max-sm:text-left max-sm:[&>*]:justify-start max-sm:[&>button]:w-fit max-sm:[&>a]:w-fit").concat(label ? ' max-sm:flex max-sm:items-baseline max-sm:gap-2' : '');
        return (<div role={rowHeader ? 'rowheader' : 'cell'} className={"".concat(flexClass, " p-2 text-body2 text-fg-primary border-t border-misc-divider ").concat(alignClass, " ").concat(stacked).concat(fill)} style={widthStyle}>
								{label && !lead ? (<>
												<span aria-hidden="true" className={"hidden w-[5.25rem] shrink-0 ".concat(highlighted ? 'text-fg-primary' : 'text-fg-secondary', " max-sm:block")}>{label}</span>
												<div className="min-w-0 max-sm:flex-1">{children}</div>
										</>) : children}
						</div>);
    }
    return (<div role={rowHeader ? 'rowheader' : 'cell'} className={"".concat(flexClass, " p-2 text-body2 text-fg-primary border-t border-misc-divider ").concat(alignClass).concat(fill)} style={widthStyle}>
						{children}
				</div>);
}
;
