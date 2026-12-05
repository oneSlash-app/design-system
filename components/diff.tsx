import React from 'react';
import type { DiffLine } from '../internal/diff';
import { focusRing } from './sharedStyles';

export type { DiffLine } from '../internal/diff';
export { diffLines } from '../internal/diff';

interface DiffProps {
  /** Prefixes the id of the scroll region */
  id: string;
  /** Visible above the lines ('settings.ts'); it names the scroll region */
  label: string;
  /** The lines in order. `diffLines(before, after)` makes them from two texts. */
  lines: DiffLine[];
  /**
   * The most lines the diff is tall; the rest scrolls inside it, in the same named region a keyboard can focus.
   * Default none: the diff is as tall as its lines.
   */
  maxRows?: number;
  /** Shown when no line changed, or there are no lines. Default 'No changes'. */
  emptyText?: string;
  /** Wrap long lines instead of scrolling them sideways. Default false. */
  wrap?: boolean;
  /** Draw each line's number in the old text and in the new text, before its mark. Default false. */
  lineNumbers?: boolean;
}

const rowFill = { added: 'bg-success-alertBg', removed: 'bg-error-alertBg', same: '' } as const;
const mark = { added: '+', removed: '-', same: '' } as const;
// As wide as four digits, so the columns line up down the diff
const numberCell = 'w-[5ch] min-w-[5ch] select-none pl-2 text-right align-top tabular-nums text-fg-secondary';
const hidden = { added: 'Added: ', removed: 'Removed: ', same: '' } as const;

/**
 * The lines a change adds and removes, in a figure: a visible label, then a table in a named region. An added
 * line has a quiet success fill and a removed line a quiet error fill, and each also has a `+` or `-` mark and
 * hidden text 'Added: ' or 'Removed: ', so color is never the only sign. A long line scrolls inside the region,
 * a Tab stop a keyboard can scroll; the page never does. When nothing changed it shows `emptyText` instead.
 * `lineNumbers` adds the old and the new line number to each row, for eyes only.
 */
export default function Diff({ id, label, lines, maxRows, emptyText = 'No changes', wrap = false, lineNumbers = false }: DiffProps) {
  const changed = lines.some((line) => line.kind !== 'same');
  return (
    <figure className="m-0 grid w-full min-w-0 max-w-full gap-y-1">
      <figcaption className="min-w-0 break-words text-caption text-fg-secondary">{label}</figcaption>
      {changed ? (
        <div
          id={`${id}-diff`}
          tabIndex={0}
          role="region"
          aria-label={label}
          // The height of that many lines; the rows have no padding of their own
          style={maxRows ? { maxHeight: `calc(${maxRows}lh)` } : undefined}
          className={`max-w-full ${maxRows ? 'overflow-auto' : 'overflow-x-auto'} rounded-control bg-background-panel font-mono text-body2 text-fg-primary ${focusRing}`}
        >
          <table className={`border-collapse ${wrap ? 'w-full table-fixed' : 'w-max min-w-full'}`}>
            <tbody>
              {lines.map((line, i) => (
                <tr key={i} className={rowFill[line.kind]}>
                  {lineNumbers && (
                    <>
                      <td aria-hidden="true" className={numberCell}>{line.oldNumber}</td>
                      <td aria-hidden="true" className={numberCell}>{line.newNumber}</td>
                    </>
                  )}
                  <td aria-hidden="true" className="w-6 select-none px-2 text-center align-top">{mark[line.kind]}</td>
                  <td className={`pr-medium align-top ${wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}`}>
                    {line.kind !== 'same' && <span className="sr-only">{hidden[line.kind]}</span>}
                    {line.text === '' ? ' ' : line.text}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="m-0 rounded-control bg-background-panel p-medium text-body2 text-fg-secondary">{emptyText}</p>
      )}
    </figure>
  );
}

export { Diff };
