'use client';
import React, { useState } from 'react';
import Heading from '../components/heading';
import Button from '../components/button';
import EmptyBox from '../components/emptyBox';
import Skeleton from '../components/skeleton';
import TableContainer from '../components/tableContainer';
import TableHeader from '../components/tableHeader';
import TableHeaderCell from '../components/tableHeaderCell';
import TableRow from '../components/tableRow';
import TableCell from '../components/tableCell';
// The plot's frame around its drawing, shared so a chart and its loading Skeleton are the same height:
// room above for the top tick, which hangs half a line over its gridline, and the x label row below,
// clear of the 0 tick that hangs half a line under the plot.
export var plotTop = 'pt-3';
export var labelRow = 'relative mt-3 h-[1.125rem]';
// The frame both charts share: the title, the summary, the legend, a polite readout line, the plot,
// and 'Show Table' with the exact values. Not exported from the package; BarChart and LineChart use it.
export default function ChartFrame(_a) {
    var id = _a.id, title = _a.title, summary = _a.summary, readout = _a.readout, _b = _a.loading, loading = _b === void 0 ? false : _b, _c = _a.empty, empty = _c === void 0 ? false : _c, emptyText = _a.emptyText, table = _a.table, plot = _a.plot, height = _a.height, legend = _a.legend;
    var _d = useState(false), open = _d[0], setOpen = _d[1];
    var titleId = "".concat(id, "-title");
    var tableId = "".concat(id, "-table");
    var ready = !loading && !empty;
    return (<figure id={id} aria-labelledby={titleId} aria-busy={loading || undefined} className="flex w-full min-w-0 flex-col gap-small">
      <Heading level={3} size="subtitle1" id={titleId}>{title}</Heading>
      <p id={"".concat(id, "-summary")} className="text-body2 text-fg-secondary">{summary}</p>
      {legend}
      {/* Kept mounted so each change is announced; it holds a line's height so the plot does not move */}
      <p role="status" aria-live="polite" className="min-h-[1.3125rem] break-words text-body2 text-fg-primary">{ready ? readout : ''}</p>
      {loading ? (
        // The plot's frame with the Skeleton in the drawing's place, so nothing moves when it loads
        <div className={plotTop}>
          <div className="[&>div]:h-full" style={{ height: height }}>
            <Skeleton variant="block" label={"Loading ".concat(title)}/>
          </div>
          <div className={labelRow}/>
        </div>) : empty ? (<EmptyBox size="small" text={emptyText}/>) : (plot)}
      {ready && (<>
          <div className="flex">
            <Button type="tertiary" size="small" state="enabled" label={open ? 'Hide Table' : 'Show Table'} aria-expanded={open} aria-controls={tableId} onClickButton={function () { return setOpen(function (o) { return !o; }); }}/>
          </div>
          <div id={tableId}>
            {open && (<TableContainer aria-label={title}>
                <TableHeader>
                  <TableRow>
                    {table.columns.map(function (c, i) { return (<TableHeaderCell key={c} align={i === 0 ? 'left' : 'right'}>{c}</TableHeaderCell>); })}
                  </TableRow>
                </TableHeader>
                {table.rows.map(function (row, r) { return (<TableRow key={r}>
                    {row.map(function (cell, i) { return (<TableCell key={i} align={i === 0 ? 'left' : 'right'}>{cell}</TableCell>); })}
                  </TableRow>); })}
              </TableContainer>)}
          </div>
        </>)}
    </figure>);
}
