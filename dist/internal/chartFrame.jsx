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
export const plotTop = 'pt-3';
export const labelRow = 'relative mt-3 h-[1.125rem]';
// The frame both charts share: the title, the summary, the legend, a polite readout line, the plot,
// and 'Show Table' with the exact values. Not exported from the package; BarChart and LineChart use it.
export default function ChartFrame({ id, title, summary, readout, readoutRoom, loading = false, empty = false, emptyText, table, plot, height, legend, footer }) {
    const [open, setOpen] = useState(false);
    const titleId = `${id}-title`;
    const tableId = `${id}-table`;
    const ready = !loading && !empty;
    // Kept mounted so each change is announced; it holds a line's height so the plot does not move
    const status = (<p role="status" aria-live="polite" className={`min-h-[1.3125rem] break-words text-body2 text-fg-primary${readoutRoom ? ' col-start-1 row-start-1' : ''}`}>{ready ? readout : ''}</p>);
    return (<figure id={id} aria-labelledby={titleId} aria-busy={loading || undefined} className="flex w-full min-w-0 flex-col gap-small">
      <Heading level={3} size="subtitle1" id={titleId}>{title}</Heading>
      <p id={`${id}-summary`} className="text-body2 text-fg-secondary">{summary}</p>
      {legend}
      {readoutRoom ? (
        // A long readout may wrap: an unseen copy of the longest one holds its height, outside the live region
        <div className="grid">
          <p aria-hidden="true" className="invisible col-start-1 row-start-1 break-words text-body2">{readoutRoom}</p>
          {status}
        </div>) : (status)}
      {loading ? (
        // The plot's frame with the Skeleton in the drawing's place, so nothing moves when it loads
        <div className={plotTop}>
          <div className="[&>div]:h-full" style={{ height }}>
            <Skeleton variant="block" label={`Loading ${title}`}/>
          </div>
          <div className={labelRow}/>
        </div>) : empty ? (<EmptyBox size="small" text={emptyText}/>) : (plot)}
      {footer}
      {ready && (<>
          <div className="flex">
            <Button type="tertiary" size="small" state="enabled" label={open ? 'Hide Table' : 'Show Table'} aria-expanded={open} aria-controls={tableId} onClickButton={() => setOpen((o) => !o)}/>
          </div>
          <div id={tableId}>
            {open && (<TableContainer aria-label={title}>
                <TableHeader>
                  <TableRow>
                    {table.columns.map((c, i) => (<TableHeaderCell key={i} align={i === 0 ? 'left' : 'right'}>{c}</TableHeaderCell>))}
                  </TableRow>
                </TableHeader>
                {table.rows.map((row, r) => (<TableRow key={r}>
                    {row.map((cell, i) => (<TableCell key={i} align={i === 0 ? 'left' : 'right'}>{cell}</TableCell>))}
                  </TableRow>))}
              </TableContainer>)}
          </div>
        </>)}
    </figure>);
}
