'use client';
import React from 'react';
export default function Line({ label, direction = 'horizontal', className = '', }) {
    const baseClasses = 'bg-misc-divider';
    if (direction === 'vertical') {
        return (<div className={`${baseClasses} w-px h-full ${className}`}/>);
    }
    if (label) {
        return (<div className={`flex items-center gap-medium w-full ${className}`}>
        <div className={`${baseClasses} h-px flex-1`}/>
        <span className="text-caption text-fg-secondary">{label}</span>
        <div className={`${baseClasses} h-px flex-1`}/>
      </div>);
    }
    return (<div className={`${baseClasses} h-px w-full ${className}`}/>);
}
