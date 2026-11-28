import React from 'react';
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
export default function StepList({ steps, numbered, 'aria-label': ariaLabel }: StepListProps): React.JSX.Element | null;
export {};
