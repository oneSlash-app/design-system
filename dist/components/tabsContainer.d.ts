import React from 'react';
interface TabsContainerProps {
    children: React.ReactNode;
    /** The container is as wide as its parent and every tab takes an equal share, label centered. */
    fill?: boolean;
    /** Names the tablist */
    'aria-label'?: string;
    /** The id of the heading that names the tablist */
    'aria-labelledby'?: string;
    /** `top`: a row of tabs above its panels. `side`: a column of tabs from md, beside its panels, and a row that scrolls on a phone. Arrow Up and Down also move, and from md the tablist says it is vertical. */
    layout?: 'top' | 'side';
}
export declare const TabsContainerContext: React.Context<boolean>;
export declare const TabsFillContext: React.Context<boolean>;
export declare const TabsLayoutContext: React.Context<"side" | "top">;
export default function TabsContainer({ children, fill, layout, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy, }: TabsContainerProps): React.JSX.Element;
export {};
