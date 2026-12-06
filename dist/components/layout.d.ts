import React from 'react';
export type Gap = 'small' | 'medium' | 'large' | 'xlarge' | 'xxlarge' | 'huge' | 'giant';
interface LayoutProps {
    children: React.ReactNode;
    gap?: Gap;
    className?: string;
}
interface StackProps extends LayoutProps {
    /** `stretch` gives every child the full width, which suits panels. `start` lets a child keep its own width, which a Button needs. */
    align?: 'stretch' | 'start';
}
export declare function Stack({ children, gap, align, className }: StackProps): React.JSX.Element;
interface ClusterProps extends LayoutProps {
    /** `between` pushes the first and last child to the ends; `end` packs the row to the right. */
    justify?: 'start' | 'between' | 'end';
    /** `start` lines the children up along the top edge; `center` along the middle; `end` along the bottom edge, so a Button sits level with the bottom of a field beside it. */
    align?: 'center' | 'start' | 'end';
}
export declare function Cluster({ children, gap, justify, align, className }: ClusterProps): React.JSX.Element;
interface GridProps extends LayoutProps {
    /** How many columns from the breakpoint `from` up. Below it: two for `compact`, otherwise one. */
    columns?: 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
    /** The breakpoint the columns start at. Default `md`. Use `lg` inside an `AppShell`, where the sidebar takes the room from md. */
    from?: 'md' | 'lg';
    compact?: boolean;
    /** `stretch` makes the items in a row the same height; `start` lets each keep its own. */
    align?: 'stretch' | 'start';
}
export declare function Grid({ children, columns, from, compact, align, gap, className }: GridProps): React.JSX.Element;
export declare function PageSection({ children, gap, className }: LayoutProps): React.JSX.Element;
interface CenterProps {
    children: React.ReactNode;
    /** `form` is a narrow column, `page` the width of a page. */
    width?: 'form' | 'page';
    /** Take at least the window height and center the column vertically too. */
    fill?: boolean;
    gap?: Gap;
}
export declare function Center({ children, width, fill, gap }: CenterProps): React.JSX.Element;
interface SplitProps {
    /** The first half, on a panel. It is not shown below the medium breakpoint. */
    aside: React.ReactNode;
    children: React.ReactNode;
    /** Take at least the window height. */
    fill?: boolean;
}
export declare function Split({ aside, children, fill }: SplitProps): React.JSX.Element;
export {};
