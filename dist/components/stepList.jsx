import React from 'react';
import { Check, Circle, Minus, X } from 'lucide-react';
import { LoadingSmall } from './loadingScreen';
var words = {
    waiting: 'Waiting',
    running: 'Running',
    done: 'Done',
    failed: 'Failed',
    cancelled: 'Cancelled',
};
// Mark colors; a running mark takes its color from the text, so it shows in dark too.
var markColors = {
    waiting: 'text-fg-secondary',
    running: 'text-fg-primary',
    done: 'text-success-text',
    failed: 'text-error-text',
    cancelled: 'text-fg-secondary',
};
var labelColors = {
    waiting: 'text-fg-secondary',
    running: 'text-fg-primary',
    done: 'text-fg-primary',
    failed: 'text-fg-primary',
    cancelled: 'text-fg-secondary',
};
// Steps with a status each: an agent's progress, a plan, an import. An ordered list.
// A screen reader hears the status, then the label ("Done: Read file"); with `numbered` it hears
// the position too ("Step 2, Running: Read file"). Each status has its own shape and word, so
// color is never the only cue. The mark box is as tall as the first text line (24px), so a
// wrapped label keeps the mark at its first line. There is no line between steps in this version.
// `numbered` draws a number column before the mark; the drawn number is hidden from assistive tech
// and the hidden text carries the position, so it is not read twice. A waiting numbered step shows
// its number and no circle, and its label is primary text: a plan waiting for approval is not disabled.
// It is read as "Step 1: Read file", with no status word, since it draws none: an approved plan is not read as waiting.
// There is no live region: a caller that updates the list while an agent works wraps it in
// `role="status"` or `aria-live="polite"` itself.
export default function StepList(_a) {
    var steps = _a.steps, _b = _a.numbered, numbered = _b === void 0 ? false : _b, ariaLabel = _a["aria-label"];
    if (steps.length === 0)
        return null;
    var mark = function (status) {
        switch (status) {
            case 'running':
                // The spinner's own "Loading" status is hidden: the row says "Running".
                return <div aria-hidden="true"><LoadingSmall size="tiny"/></div>;
            case 'done':
                return <Check className="size-4" strokeWidth={2} aria-hidden/>;
            case 'failed':
                return <X className="size-4" strokeWidth={2} aria-hidden/>;
            case 'cancelled':
                return <Minus className="size-4" strokeWidth={2} aria-hidden/>;
            default:
                return <Circle className="size-4" strokeWidth={2} aria-hidden/>;
        }
    };
    return (<ol role="list" aria-label={ariaLabel} className="flex flex-col gap-medium">
      {steps.map(function (step, i) {
            var _a;
            var status = (_a = step.status) !== null && _a !== void 0 ? _a : 'waiting';
            var label = labelColors[status === 'waiting' && numbered ? 'running' : status];
            var spoken = numbered
                ? status === 'waiting' ? "Step ".concat(i + 1, ": ") : "Step ".concat(i + 1, ", ").concat(words[status], ": ")
                : "".concat(words[status], ": ");
            return (<li key={i} aria-current={status === 'running' ? 'step' : undefined} className="flex items-start gap-medium">
            {numbered && (<span aria-hidden="true" className="flex h-6 w-6 flex-shrink-0 items-center justify-center text-body2 text-fg-secondary">{i + 1}</span>)}
            {(!numbered || status !== 'waiting') && (<span aria-hidden="true" className={"flex flex-shrink-0 items-center justify-center w-6 h-6 ".concat(markColors[status])}>
                {mark(status)}
              </span>)}
            <span className="flex flex-col flex-1 min-w-0">
              <span className={"break-words text-body1 ".concat(label)}>
                <span className="sr-only">{spoken}</span>
                {step.label}
              </span>
              {step.detail && <span className="break-words text-body2 text-fg-secondary">{step.detail}</span>}
            </span>
          </li>);
        })}
    </ol>);
}
