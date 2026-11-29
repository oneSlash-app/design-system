import React from 'react';

interface TabPanelProps {
  /** The panel's id: the `controls` of its `Tab` */
  id: string;
  /** The id of the `Tab` that shows this panel */
  labelledBy: string;
  /** The panel of the selected tab. The others stay in the page, `hidden`. */
  selected: boolean;
  children: React.ReactNode;
}

/**
 * The panel a `Tab` shows. Every panel is in the server HTML and only the selected one is visible.
 * It takes a Tab stop, so Tab from the selected tab lands on its panel.
 */
export default function TabPanel({ id, labelledBy, selected, children }: TabPanelProps) {
  return (
    <div
      role="tabpanel"
      id={id}
      aria-labelledby={labelledBy}
      hidden={!selected}
      tabIndex={0}
      className="rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary"
    >
      {children}
    </div>
  );
}
