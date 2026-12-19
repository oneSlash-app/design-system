import React from 'react';
const tones = { panel: 'bg-background-panel', paper: 'bg-background-paper' };
const paddings = {
    small: 'p-medium md:p-large',
    medium: 'p-large md:p-xxlarge',
    large: 'p-xlarge md:p-xxlarge',
    xlarge: 'p-xlarge md:p-huge',
};
const heights = {
    short: 'min-h-[var(--os-stage-short)]',
    tall: 'min-h-[var(--os-stage-short)] md:min-h-[var(--os-stage-tall)]',
};
export default function Surface({ children, tone = 'panel', padding = 'large', minHeight, align = 'start', className = '', }) {
    const alignClasses = align === 'center' ? 'flex items-center justify-center overflow-hidden' : '';
    return (<div className={`rounded-container ${tones[tone]} ${paddings[padding]} ${minHeight ? heights[minHeight] : ''} ${alignClasses} ${className}`}>
      {children}
    </div>);
}
