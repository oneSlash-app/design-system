import React from 'react';
export interface PlanGridPlan {
    id: string;
    name: string;
    /** The amount, such as `$8`. It wraps when it is long. */
    price: React.ReactNode;
    /** What the price covers, such as `per member per month`. */
    period?: React.ReactNode;
    /** A static tag, such as a `Tag` that says 'Save 33%'. Never a clickable one. */
    tag?: React.ReactNode;
    features: React.ReactNode[];
    /** Goes last in the plan, such as a `Button`. A plan without one has no empty space at the foot. */
    action?: React.ReactNode;
    /** Makes this plan stand out, as `highlight` on the grid says. Give it to one plan at most. It is only seen, not heard: add a `tag`, such as 'Most popular', so a screen reader hears it too. */
    highlight?: boolean;
}
export interface PlanGridProps {
    plans: PlanGridPlan[];
    /** `boxes` sets each plan in a box on the panel color, with its features in a check list. `columns` has no boxes: a large price and features between hairlines. Default `boxes`. */
    layout?: 'boxes' | 'columns';
    /** How the highlighted plan stands out: a border in the primary color, or `raised` with the overlay shadow. Both are only seen: give that plan a `tag` too. Default `border`. */
    highlight?: 'border' | 'raised';
    /** The plan names' element. Pick the one that fits the page's outline. Default 3. */
    headingLevel?: 2 | 3 | 4;
    className?: string;
}
export default function PlanGrid({ plans, layout, highlight, headingLevel, className }: PlanGridProps): React.JSX.Element;
export { PlanGrid };
