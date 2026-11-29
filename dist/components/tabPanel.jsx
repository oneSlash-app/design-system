import React from 'react';
/**
 * The panel a `Tab` shows. Every panel is in the server HTML and only the selected one is visible.
 * It takes a Tab stop, so Tab from the selected tab lands on its panel.
 */
export default function TabPanel(_a) {
    var id = _a.id, labelledBy = _a.labelledBy, selected = _a.selected, children = _a.children;
    return (<div role="tabpanel" id={id} aria-labelledby={labelledBy} hidden={!selected} tabIndex={0} className="rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary">
      {children}
    </div>);
}
