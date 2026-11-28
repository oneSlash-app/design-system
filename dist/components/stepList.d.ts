import React from 'react';
export type StepStatus = 'waiting' | 'running' | 'done' | 'failed' | 'cancelled';
export interface Step {
    label: string;
    /** Default `waiting` */
    status?: StepStatus;
    /** One line of secondary text under the label */
    detail?: string;
}
interface StepListProps {
    steps: Step[];
    /** Numbers every step in a column before the status mark, for a plan whose order matters */
    numbered?: boolean;
    'aria-label'?: string;
}
export default function StepList({ steps, numbered, 'aria-label': ariaLabel }: StepListProps): React.JSX.Element | null;
export {};
