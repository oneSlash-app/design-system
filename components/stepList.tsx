import React from 'react';
import { Check, Circle, Minus, X } from 'lucide-react';
import { LoadingSmall } from './loadingScreen';

export type StepListStatus = 'waiting' | 'running' | 'done' | 'failed' | 'cancelled';

export interface StepListStep {
  label: string;
  /** Default `waiting` */
  status?: StepListStatus;
  /** One line of secondary text under the label */
  detail?: string;
}

// Old names, kept only until the design cases import the new ones; removed before 2.17.0 is released
/** @deprecated Use `StepListStatus` */
export type StepStatus = StepListStatus;
/** @deprecated Use `StepListStep` */
export type Step = StepListStep;

interface StepListProps {
  steps: StepListStep[];
  /** Numbers every step in a column before the status mark, for a plan whose order matters */
  numbered?: boolean;
  'aria-label'?: string;
}

const words: Record<StepListStatus, string> = {
  waiting: 'Waiting',
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

// Mark colors; a running mark takes its color from the text, so it shows in dark too.
const markColors: Record<StepListStatus, string> = {
  waiting: 'text-fg-secondary',
  running: 'text-fg-primary',
  done: 'text-success-text',
  failed: 'text-error-text',
  cancelled: 'text-fg-secondary',
};

const labelColors: Record<StepListStatus, string> = {
  waiting: 'text-fg-secondary',
  running: 'text-fg-primary',
  done: 'text-fg-primary',
  failed: 'text-fg-primary',
  cancelled: 'text-fg-secondary',
};

// Steps with a status each: an agent's progress, a plan, an import. An ordered list.
// A screen reader hears the status, then the label ("Done: Read file"); with `numbered` it hears
// the position too ("Step 2, Waiting: Read file"). Each status has its own shape and word, so
// color is never the only cue. The mark box is as tall as the first text line (24px), so a
// wrapped label keeps the mark at its first line. There is no line between steps in this version.
// `numbered` draws a number column before the mark; the drawn number is hidden from assistive tech
// and the hidden text carries the position, so it is not read twice. A waiting numbered step shows
// its number and no circle, and its label is primary text: a plan waiting for approval is not disabled.
// There is no live region: a caller that updates the list while an agent works wraps it in
// `role="status"` or `aria-live="polite"` itself.
export default function StepList({ steps, numbered = false, 'aria-label': ariaLabel }: StepListProps) {
  if (steps.length === 0) return null;

  const mark = (status: StepListStatus) => {
    switch (status) {
      case 'running':
        // The spinner's own "Loading" status is hidden: the row says "Running".
        return <div aria-hidden="true"><LoadingSmall size="tiny" /></div>;
      case 'done':
        return <Check className="size-4" strokeWidth={2} aria-hidden />;
      case 'failed':
        return <X className="size-4" strokeWidth={2} aria-hidden />;
      case 'cancelled':
        return <Minus className="size-4" strokeWidth={2} aria-hidden />;
      default:
        return <Circle className="size-4" strokeWidth={2} aria-hidden />;
    }
  };

  return (
    <ol role="list" aria-label={ariaLabel} className="flex flex-col gap-medium">
      {steps.map((step, i) => {
        const status = step.status ?? 'waiting';
        const label = labelColors[status === 'waiting' && numbered ? 'running' : status];
        const spoken = numbered ? `Step ${i + 1}, ${words[status]}: ` : `${words[status]}: `;
        return (
          <li key={i} aria-current={status === 'running' ? 'step' : undefined} className="flex items-start gap-medium">
            {numbered && (
              <span aria-hidden="true" className="flex h-6 w-6 flex-shrink-0 items-center justify-center text-body2 text-fg-secondary">{i + 1}</span>
            )}
            {(!numbered || status !== 'waiting') && (
              <span aria-hidden="true" className={`flex flex-shrink-0 items-center justify-center w-6 h-6 ${markColors[status]}`}>
                {mark(status)}
              </span>
            )}
            <span className="flex flex-col flex-1 min-w-0">
              <span className={`break-words text-body1 ${label}`}>
                <span className="sr-only">{spoken}</span>
                {step.label}
              </span>
              {step.detail && <span className="break-words text-body2 text-fg-secondary">{step.detail}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
