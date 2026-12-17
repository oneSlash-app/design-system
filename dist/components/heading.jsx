import React from 'react';
var sizes = {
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
var Heading = React.forwardRef(function Heading(_a, ref) {
    var children = _a.children, _b = _a.level, level = _b === void 0 ? 3 : _b, _c = _a.size, size = _c === void 0 ? 'h6' : _c, _d = _a.color, color = _d === void 0 ? 'default' : _d, id = _a.id, _e = _a.className, className = _e === void 0 ? '' : _e, tabIndex = _a.tabIndex;
    var Tag = "h".concat(level);
    return (<Tag ref={ref} id={id} tabIndex={tabIndex} className={"".concat(sizes[size], " ").concat(color === 'danger' ? 'text-error-text' : 'text-fg-primary', " ").concat(className)}>
      {children}
    </Tag>);
});
export default Heading;
