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
export default function TabPanel({ id, labelledBy, selected, children }: TabPanelProps): React.JSX.Element;
export {};
