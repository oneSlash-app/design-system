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
// A screen reader hears the status, then the label. Each status has its own shape and word,
// so color is never the only cue. The mark box is as tall as the first text line (24px), so a
// wrapped label keeps the mark at its first line. There is no line between steps in this version.
// `numbered` draws the index hidden from assistive tech: the <ol> already numbers the items.
export default function StepList(_a) {
    var steps = _a.steps, _b = _a.numbered, numbered = _b === void 0 ? false : _b, ariaLabel = _a["aria-label"];
    if (steps.length === 0)
        return null;
    var mark = function (status, index) {
        switch (status) {
            case 'running':
                // The spinner's own "Loading" status is hidden: the row says "Running".
                return <span aria-hidden="true"><LoadingSmall size="tiny"/></span>;
            case 'done':
                return <Check className="size-4" strokeWidth={2} aria-hidden/>;
            case 'failed':
                return <X className="size-4" strokeWidth={2} aria-hidden/>;
            case 'cancelled':
                return <Minus className="size-4" strokeWidth={2} aria-hidden/>;
            default:
                return numbered ? (<span aria-hidden="true" className="text-body2">{index + 1}</span>) : (<Circle className="size-4" strokeWidth={2} aria-hidden/>);
        }
    };
    return (<ol aria-label={ariaLabel} className="flex flex-col gap-medium">
      {steps.map(function (step, i) {
            var _a;
            var status = (_a = step.status) !== null && _a !== void 0 ? _a : 'waiting';
            return (<li key={i} aria-current={status === 'running' ? 'step' : undefined} className="flex items-start gap-medium">
            <span className={"flex flex-shrink-0 items-center justify-center w-6 h-6 ".concat(markColors[status])}>
              {mark(status, i)}
              <span className="sr-only">{words[status]}</span>
            </span>
            <span className="flex flex-col flex-1 min-w-0">
              <span className={"break-words text-body1 ".concat(labelColors[status])}>{step.label}</span>
              {step.detail && <span className="break-words text-body2 text-fg-secondary">{step.detail}</span>}
            </span>
          </li>);
        })}
    </ol>);
}
