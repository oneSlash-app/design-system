import React from 'react';
var widthClasses = { full: 'w-full', large: 'w-3/4', medium: 'w-1/2', small: 'w-1/4' };
var shorter = { full: 'large', large: 'medium', medium: 'small', small: 'small' };
var heightClasses = { small: 'h-6', medium: 'h-12', large: 'h-[120px]' };
var base = 'bg-fg-primary/10 animate-pulse motion-reduce:animate-none';
// A body line is 24px tall: each bar sits in a 24px slot so the text that replaces it does not move the page
var TextLine = function (_a) {
    var width = _a.width;
    return (<div className="flex h-6 items-center">
    <div className={"".concat(widthClasses[width], " h-4 rounded-control ").concat(base)}/>
  </div>);
};
/**
 * A still block in the shape of what will load, so a table or a tile keeps its size while it loads.
 * It is hidden from the accessibility tree; give it a `label` once per region so the loading is announced once.
 * The slow pulse stops under reduced motion. A status region announces most reliably when it stays mounted and its text changes.
 */
export default function Skeleton(_a) {
    var _b = _a.variant, variant = _b === void 0 ? 'text' : _b, _c = _a.width, width = _c === void 0 ? 'full' : _c, _d = _a.lines, lines = _d === void 0 ? 1 : _d, _e = _a.height, height = _e === void 0 ? 'medium' : _e, label = _a.label;
    var shape;
    if (variant === 'circle') {
        shape = <div aria-hidden="true" className={"h-7 w-7 shrink-0 rounded-full ".concat(base)}/>;
    }
    else if (variant === 'block') {
        shape = <div aria-hidden="true" className={"".concat(widthClasses[width], " ").concat(heightClasses[height], " rounded-container ").concat(base)}/>;
    }
    else if (lines > 1) {
        shape = (<div aria-hidden="true" className="flex flex-col w-full">
        {Array.from({ length: lines }, function (_, i) { return (<TextLine key={i} width={i === lines - 1 ? shorter[width] : width}/>); })}
      </div>);
    }
    else {
        shape = <div aria-hidden="true" className="w-full"><TextLine width={width}/></div>;
    }
    if (!label)
        return <>{shape}</>;
    return (<>
      {shape}
      <span role="status" className="sr-only">{label}</span>
    </>);
}
