import React from 'react';
type RouterLike = {
    push: (url: string) => void;
};
type TabProps = {
    label: string;
    secondLabel?: string;
    href?: string;
    isSelected: boolean;
    onClickTab: () => void;
    onClickActionIcon?: any;
    decoIcon?: string;
    actionIcon?: string;
    router?: RouterLike;
    size?: 'medium' | 'small' | 'tiny';
    /** The tab's id, for a `TabPanel`'s `labelledBy` */
    id?: string;
    /** The id of the `TabPanel` this tab shows (`aria-controls`) */
    controls?: string;
};
export default function Tab({ label, secondLabel, href, isSelected, onClickTab, onClickActionIcon, decoIcon, actionIcon, router, size, id, controls, }: TabProps): React.JSX.Element;
export {};
