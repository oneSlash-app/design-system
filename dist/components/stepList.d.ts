import React from 'react';
export type StepListStatus = 'waiting' | 'running' | 'done' | 'failed' | 'cancelled';
export interface StepListStep {
    label: string;
    /** Default `waiting` */
    status?: StepListStatus;
    /** One line of secondary text under the label */
    detail?: string;
}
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
export default function StepList({ steps, numbered, 'aria-label': ariaLabel }: StepListProps): React.JSX.Element | null;
export {};
