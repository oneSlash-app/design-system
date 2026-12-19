import React from 'react';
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
const Heading = React.forwardRef(function Heading({ children, level = 3, size = 'h6', color = 'default', id, className = '', tabIndex }, ref) {
    const Tag = `h${level}`;
    return (<Tag ref={ref} id={id} tabIndex={tabIndex} className={`${sizes[size]} ${color === 'danger' ? 'text-error-text' : 'text-fg-primary'} ${className}`}>
      {children}
    </Tag>);
});
export default Heading;
