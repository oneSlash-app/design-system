import React from 'react';
import { focusRing } from './sharedStyles';
export { diffLines } from '../internal/diff';
var rowFill = { added: 'bg-success-alertBg', removed: 'bg-error-alertBg', same: '' };
var mark = { added: '+', removed: '-', same: '' };
// As wide as four digits, so the columns line up down the diff
var numberCell = 'w-[5ch] min-w-[5ch] select-none pl-2 text-right align-top tabular-nums text-fg-secondary';
var hidden = { added: 'Added: ', removed: 'Removed: ', same: '' };
/**
 * The lines a change adds and removes, in a figure: a visible label, then a table in a named region. An added
 * line has a quiet success fill and a removed line a quiet error fill, and each also has a `+` or `-` mark and
 * hidden text 'Added: ' or 'Removed: ', so color is never the only sign. A long line scrolls inside the region,
 * a Tab stop a keyboard can scroll; the page never does. When nothing changed it shows `emptyText` instead.
 * `lineNumbers` adds the old and the new line number to each row, for eyes only.
 */
export default function Diff(_a) {
    var id = _a.id, label = _a.label, lines = _a.lines, maxRows = _a.maxRows, _b = _a.emptyText, emptyText = _b === void 0 ? 'No changes' : _b, _c = _a.wrap, wrap = _c === void 0 ? false : _c, _d = _a.lineNumbers, lineNumbers = _d === void 0 ? false : _d;
    var changed = lines.some(function (line) { return line.kind !== 'same'; });
    return (<figure className="m-0 grid w-full min-w-0 max-w-full gap-y-1">
      <figcaption className="min-w-0 break-words text-caption text-fg-secondary">{label}</figcaption>
      {changed ? (<div id={"".concat(id, "-diff")} tabIndex={0} role="region" aria-label={label} 
        // The height of that many lines; the rows have no padding of their own
        style={maxRows ? { maxHeight: "calc(".concat(maxRows, "lh)") } : undefined} className={"max-w-full ".concat(maxRows ? 'overflow-auto' : 'overflow-x-auto', " rounded-control bg-background-panel font-mono text-body2 text-fg-primary ").concat(focusRing)}>
          <table className={"border-collapse ".concat(wrap ? 'w-full table-fixed' : 'w-max min-w-full')}>
            <tbody>
              {lines.map(function (line, i) { return (<tr key={i} className={rowFill[line.kind]}>
                  {lineNumbers && (<>
                      <td aria-hidden="true" className={numberCell}>{line.oldNumber}</td>
                      <td aria-hidden="true" className={numberCell}>{line.newNumber}</td>
                    </>)}
                  <td aria-hidden="true" className="w-6 select-none px-2 text-center align-top">{mark[line.kind]}</td>
                  <td className={"pr-medium align-top ".concat(wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre')}>
                    {line.kind !== 'same' && <span className="sr-only">{hidden[line.kind]}</span>}
                    {line.text === '' ? ' ' : line.text}
                  </td>
                </tr>); })}
            </tbody>
          </table>
        </div>) : (<p className="m-0 rounded-control bg-background-panel p-medium text-body2 text-fg-secondary">{emptyText}</p>)}
    </figure>);
}
export { Diff };
