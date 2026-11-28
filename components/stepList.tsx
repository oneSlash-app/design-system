import React from 'react';
import { Check, Circle, Minus, X } from 'lucide-react';
import { LoadingSmall } from './loadingScreen';

type StepStatus = 'waiting' | 'running' | 'done' | 'failed' | 'cancelled';

interface Step {
  label: string;
  /** Default `waiting` */
  status?: StepStatus;
  /** One line of secondary text under the label */
  detail?: string;
}

interface StepListProps {
  steps: Step[];
  /** Shows 1, 2, 3 in place of the waiting mark, for a plan whose order matters */
  numbered?: boolean;
  'aria-label'?: string;
}

const words: Record<StepStatus, string> = {
  waiting: 'Waiting',
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

// Mark colors; a running mark takes its color from the text, so it shows in dark too.
const markColors: Record<StepStatus, string> = {
  waiting: 'text-fg-secondary',
  running: 'text-fg-primary',
  done: 'text-success-text',
  failed: 'text-error-text',
  cancelled: 'text-fg-secondary',
};

const labelColors: Record<StepStatus, string> = {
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
export default function StepList({ steps, numbered = false, 'aria-label': ariaLabel }: StepListProps) {
  if (steps.length === 0) return null;

  const mark = (status: StepStatus, index: number) => {
    switch (status) {
      case 'running':
        // The spinner's own "Loading" status is hidden: the row says "Running".
        return <span aria-hidden="true"><LoadingSmall size="tiny" /></span>;
      case 'done':
        return <Check className="size-4" strokeWidth={2} aria-hidden />;
      case 'failed':
        return <X className="size-4" strokeWidth={2} aria-hidden />;
      case 'cancelled':
        return <Minus className="size-4" strokeWidth={2} aria-hidden />;
      default:
        return numbered ? (
          <span aria-hidden="true" className="text-body2">{index + 1}</span>
        ) : (
          <Circle className="size-4" strokeWidth={2} aria-hidden />
        );
    }
  };

  return (
    <ol aria-label={ariaLabel} className="flex flex-col gap-medium">
      {steps.map((step, i) => {
        const status = step.status ?? 'waiting';
        return (
          <li key={i} aria-current={status === 'running' ? 'step' : undefined} className="flex items-start gap-medium">
            <span className={`flex flex-shrink-0 items-center justify-center w-6 h-6 ${markColors[status]}`}>
              {mark(status, i)}
              <span className="sr-only">{words[status]}</span>
            </span>
            <span className="flex flex-col flex-1 min-w-0">
              <span className={`break-words text-body1 ${labelColors[status]}`}>{step.label}</span>
              {step.detail && <span className="break-words text-body2 text-fg-secondary">{step.detail}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
