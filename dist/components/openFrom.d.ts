import React from 'react';
export interface OpenFromProps {
    /** The item that is open, or null or undefined for the list */
    openId: string | null | undefined;
    /** The list. Mark each item with `data-open-id`, its id. */
    list: React.ReactNode;
    /** The open item's page. It can be empty while the list shows. */
    page: React.ReactNode;
}
/**
 * A list whose items open into a page in the same screen. The page grows out of its item and closes back into it. The list
 * stays mounted, hidden, so its state is kept, and closing puts the scroll and the focus back. It scrolls with whatever is
 * around it.
 */
export default function OpenFrom({ openId, list, page }: OpenFromProps): React.JSX.Element;
export { OpenFrom };
