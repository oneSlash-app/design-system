import React from 'react';
/**
 * Text a screen reader reads and the screen does not show. Show the words on screen when you can: a line that
 * everyone sees helps everyone. Use this only where a visible line would repeat what the screen already shows.
 */
export default function VisuallyHidden(_a) {
    var children = _a.children, role = _a.role, id = _a.id;
    return (<span id={id} role={role} className="sr-only">
      {children}
    </span>);
}
export { VisuallyHidden };
