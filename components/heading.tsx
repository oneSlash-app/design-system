import React from 'react';

interface HeadingProps {
  children: React.ReactNode;
  /** The element: h1 to h4. Pick the one that fits the page's outline, not the size. */
  level?: 1 | 2 | 3 | 4;
  /** How large it is set. */
  size?: 'h4' | 'h5' | 'h6' | 'subtitle1';
  /** `danger` gives the heading the error text color, for a danger zone. */
  color?: 'default' | 'danger';
  id?: string;
  className?: string;
  /** -1 lets a page move focus to the heading (a pane's title on open) without putting it in the tab order. */
  tabIndex?: number;
}

const sizes = {
  h4: 'text-h4',
  h5: 'text-h5',
  h6: 'text-h6',
  subtitle1: 'text-subtitle1',
};

export default function Heading({ children, level = 3, size = 'h6', color = 'default', id, className = '', tabIndex }: HeadingProps) {
  const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4';
  return (
    <Tag id={id} tabIndex={tabIndex} className={`${sizes[size]} ${color === 'danger' ? 'text-error-text' : 'text-fg-primary'} ${className}`}>
      {children}
    </Tag>
  );
}
