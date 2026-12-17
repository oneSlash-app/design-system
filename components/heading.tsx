import React from 'react';

interface HeadingProps {
  children: React.ReactNode;
  /** The element: h1 to h4. Pick the one that fits the page's outline, not the size. */
  level?: 1 | 2 | 3 | 4;
  /**
   * How large it is set. Default 'h6'. `level` still picks the element, so the page's outline does not change with the size.
   * The size does not change with the window. For a size that steps down on a phone, use the part that owns the heading (`Hero`, `PageHeader`).
   */
  size?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'subtitle1' | 'subtitle2';
  /** `danger` gives the heading the error text color, for a danger zone. */
  color?: 'default' | 'danger';
  id?: string;
  className?: string;
  /** -1 lets a page move focus to the heading (a pane's title on open) without putting it in the tab order. */
  tabIndex?: number;
}

const sizes = {
  h1: 'text-h1',
  h2: 'text-h2',
  h3: 'text-h3',
  h4: 'text-h4',
  h5: 'text-h5',
  h6: 'text-h6',
  subtitle1: 'text-subtitle1',
  subtitle2: 'text-subtitle2',
};

// The ref lands on the heading element, so a screen can move focus to a step's heading (with tabIndex -1).
const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(function Heading({ children, level = 3, size = 'h6', color = 'default', id, className = '', tabIndex }, ref) {
  const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4';
  return (
    <Tag ref={ref} id={id} tabIndex={tabIndex} className={`${sizes[size]} ${color === 'danger' ? 'text-error-text' : 'text-fg-primary'} ${className}`}>
      {children}
    </Tag>
  );
});

export default Heading;
