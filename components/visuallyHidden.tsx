import React from 'react';

interface VisuallyHiddenProps {
  children: React.ReactNode;
  /**
   * `status` makes the text a polite live region, so a screen reader says it when it changes, such as a result
   * count. Draw it with empty text first, then change the text. Default none.
   */
  role?: 'status';
  /** So a control can point at the text with `aria-describedby` */
  id?: string;
}

/**
 * Text a screen reader reads and the screen does not show. Show the words on screen when you can: a line that
 * everyone sees helps everyone. Use this only where a visible line would repeat what the screen already shows.
 */
export default function VisuallyHidden({ children, role, id }: VisuallyHiddenProps) {
  return (
    <span id={id} role={role} className="sr-only">
      {children}
    </span>
  );
}

export { VisuallyHidden };
