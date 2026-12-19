import React from 'react';
const tones = { primary: 'text-fg-primary', secondary: 'text-fg-secondary', inherit: '' };
const sizes = { body1: 'text-body1', body2: 'text-body2', caption: 'text-caption' };
const measures = {
    narrow: 'max-w-measure-narrow',
    lede: 'max-w-measure-lede',
    body: 'max-w-measure-body',
    wide: 'max-w-measure-wide',
    none: '',
};
// The ref lands on the <p>, so a screen can scroll to the line.
const Paragraph = React.forwardRef(function Paragraph({ children, tone = 'primary', size = 'body1', measure = 'body', mono = false, className = '', id, role, }, ref) {
    return (<p ref={ref} id={id} role={role} className={`${sizes[size]} ${tones[tone]} ${measures[measure]} ${mono ? 'font-mono' : ''} ${className}`}>
      {children}
    </p>);
});
export default Paragraph;
