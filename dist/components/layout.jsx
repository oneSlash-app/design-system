import React from 'react';
const gaps = {
    small: 'gap-small',
    medium: 'gap-medium',
    large: 'gap-large',
    xlarge: 'gap-xlarge',
    xxlarge: 'gap-xxlarge',
    huge: 'gap-huge',
    giant: 'gap-giant',
};
// One column of things, a spacing token apart.
export function Stack({ children, gap = 'large', align = 'stretch', className = '' }) {
    return <div className={`flex flex-col ${align === 'start' ? 'items-start' : ''} ${gaps[gap]} ${className}`}>{children}</div>;
}
const clusterJustify = { start: '', between: ' justify-between', end: ' justify-end' };
const clusterAlign = { center: 'items-center', start: 'items-start', end: 'items-end' };
// Things that sit in a row and wrap, a spacing token apart.
export function Cluster({ children, gap = 'medium', justify = 'start', align = 'center', className = '' }) {
    return (<div className={`flex flex-wrap ${clusterAlign[align]} ${gaps[gap]}${clusterJustify[justify]} ${className}`}>
      {children}
    </div>);
}
const mdColumns = {
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-3',
    4: 'md:grid-cols-4',
    5: 'md:grid-cols-5',
    6: 'md:grid-cols-6',
    7: 'md:grid-cols-7',
    8: 'md:grid-cols-8',
    9: 'md:grid-cols-9',
    10: 'md:grid-cols-10',
};
const lgColumns = {
    2: 'lg:grid-cols-2',
    3: 'lg:grid-cols-3',
    4: 'lg:grid-cols-4',
    5: 'lg:grid-cols-5',
    6: 'lg:grid-cols-6',
    7: 'lg:grid-cols-7',
    8: 'lg:grid-cols-8',
    9: 'lg:grid-cols-9',
    10: 'lg:grid-cols-10',
};
export function Grid({ children, columns = 2, from = 'md', compact = false, align = 'stretch', gap = 'large', className = '' }) {
    return (<div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-1'} ${(from === 'lg' ? lgColumns : mdColumns)[columns]} ${align === 'start' ? 'items-start' : ''} ${gaps[gap]} ${className}`}>
      {children}
    </div>);
}
// A section of a page: a column of its parts. The first child is usually a SectionIntro.
// Children take the full width; put a Button in a Cluster so it keeps its own.
export function PageSection({ children, gap = 'huge', className = '' }) {
    return <section className={`flex flex-col ${gaps[gap]} ${className}`}>{children}</section>;
}
// A column centered in the window. For a page that is one narrow thing, such as a form.
export function Center({ children, width = 'form', fill = false, gap = 'xlarge' }) {
    return (<div className={`mx-auto flex w-full flex-col px-xlarge ${width === 'page' ? 'max-w-page' : 'max-w-form'} ${fill ? 'min-h-screen justify-center' : ''} ${gaps[gap]}`}>
      {children}
    </div>);
}
// A page of two equal halves from the medium breakpoint up. Below it, only the children.
// Put a `<Center fill>` in the second half to center a form in it.
export function Split({ aside, children, fill = false }) {
    return (<div className={`grid grid-cols-1 md:grid-cols-2 ${fill ? 'min-h-screen' : ''}`}>
      <div className="hidden md:flex items-center justify-center bg-background-panel p-xxlarge">{aside}</div>
      <div>{children}</div>
    </div>);
}
