'use client';
import React, { Suspense, lazy } from 'react';
const NamedIcon = lazy(() => import('./namedIcon'));
// A Tailwind class that sets a width or a height, with any variant or `!` in front
const SIZE_CLASS = /(^|[\s:!])(w|h|size)-/;
export default function IconSlot({ icon, className, strokeWidth = 2, size, warnIfMissing }) {
    if (!icon)
        return null;
    if (React.isValidElement(icon)) {
        const own = icon.props;
        // The caller's own size wins: two size classes on one element would leave the result to CSS order
        if (own.className && SIZE_CLASS.test(own.className))
            return icon;
        const merged = [own.className, className].filter(Boolean).join(' ') || undefined;
        // A Lucide icon passed from a Server Component arrives already rendered, as an <svg> with
        // Lucide's own classes and its default width and height. The size class overrides those
        // attributes; a pixel size replaces them.
        if (typeof icon.type === 'string') {
            const box = size !== undefined && icon.type === 'svg' ? { width: size, height: size } : {};
            return React.cloneElement(icon, { className: merged, ...box });
        }
        // `strokeWidth` and `size` are props of an icon component, not attributes of a plain tag
        return React.cloneElement(icon, {
            className: merged,
            strokeWidth: own.strokeWidth ?? strokeWidth,
            ...(size !== undefined && own.size === undefined ? { size } : {}),
        });
    }
    if (typeof icon === 'string') {
        return (
        // The empty box holds the icon's place until the icon set has loaded
        <Suspense fallback={<span aria-hidden="true" className={`inline-block ${className ?? ''}`} style={size !== undefined ? { width: size, height: size } : undefined}/>}>
        <NamedIcon name={icon} className={className} strokeWidth={strokeWidth} size={size} warnIfMissing={warnIfMissing}/>
      </Suspense>);
    }
    const Component = icon;
    return <Component className={className} strokeWidth={strokeWidth} {...(size !== undefined ? { size } : {})}/>;
}
