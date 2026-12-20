import React from 'react';
import { type IconComponent } from './iconSlot';
export interface SearchResult {
    id: string;
    title: string;
    /** A line of the text around the match. The query's words are marked in it, as in the title. */
    excerpt?: string;
    /** Where it is, such as the workspace or the section. */
    secondLabel?: string;
    href: string;
    /** A Lucide icon name for the kind of thing it is. */
    iconName?: string;
    /** An icon component (only that icon is bundled) or an element. Wins over `iconName`. */
    icon?: IconComponent | React.ReactElement;
}
export interface SearchGroup {
    /** Names the group, such as 'Docs' or 'Tasks'. */
    label: string;
    items: SearchResult[];
}
interface SearchDialogProps {
    isOpen: boolean;
    onClose: () => void;
    query: string;
    onQueryChange: (query: string) => void;
    /** The results for `query`. While `status` is 'loading', the last results stay on screen. */
    groups: SearchGroup[];
    /**
     * 'idle' before anything is typed, 'loading' while the caller fetches, 'done' with the results, 'error' when the
     * fetch failed. The caller drops a reply for an older query, so `groups` always answer the current `query`.
     */
    status: 'idle' | 'loading' | 'done' | 'error';
    /** Called by 'Try Again' after a failure. */
    onRetry?: () => void;
    /** Shown before anything is typed, at most 6, most recent first. */
    recent?: SearchResult[];
    /** Names the dialog and the field. Defaults to 'Search'. */
    'aria-label'?: string;
    placeholder?: string;
}
/**
 * Site search in a Modal: the field first, then the results in groups. Focus stays in the field; the arrows move the
 * highlight, Enter follows the highlighted link, and Escape closes. One polite status says the count, 'Searching'
 * after 300 ms of waiting, that nothing matched, or that search failed. The caller fetches and passes the results.
 */
export default function SearchDialog({ isOpen, onClose, query, onQueryChange, groups, status, onRetry, recent, 'aria-label': ariaLabel, placeholder, }: SearchDialogProps): React.JSX.Element;
export { SearchDialog };
