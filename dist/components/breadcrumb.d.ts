import React from 'react';
interface BreadcrumbItem {
    label: string;
    href?: string;
}
interface BreadcrumbProps {
    /** The trail from the top to the current page. The last item is the current page and is not a link. */
    items: BreadcrumbItem[];
    'aria-label'?: string;
}
export default function Breadcrumb({ items, 'aria-label': ariaLabel }: BreadcrumbProps): React.JSX.Element | null;
export {};
