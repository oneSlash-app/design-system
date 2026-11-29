export type HighlightPart = {
    text: string;
    match: boolean;
};
export declare function highlightParts(text: string, query: string): HighlightPart[];
