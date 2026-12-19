import React from 'react';
const fits = { cover: 'object-cover', contain: 'object-contain' };
export default function Image({ src, alt, width, height, fit, loading, className }) {
    const classes = [fit && fits[fit], className].filter(Boolean).join(' ') || undefined;
    return <img src={src} alt={alt} width={width} height={height} loading={loading} className={classes}/>;
}
