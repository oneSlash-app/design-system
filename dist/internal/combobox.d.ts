export declare function comboboxProps({ listId, open, activeId }: {
    listId: string;
    open: boolean;
    activeId?: string;
}): {
    role: "combobox";
    'aria-autocomplete': "list";
    'aria-expanded': boolean;
    'aria-controls': string | undefined;
    'aria-activedescendant': string | undefined;
};
export declare function comboboxKey(e: {
    key: string;
    isComposing?: boolean;
    keyCode?: number;
}, active: number, count: number): {
    move: number;
} | {
    pick: number;
} | null;
