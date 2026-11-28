export declare function fitHeight({ scrollHeight, lineHeight, paddingY, borderY, maxRows, }: {
    scrollHeight: number;
    lineHeight: number;
    paddingY: number;
    borderY: number;
    maxRows: number;
}): {
    height: number;
    scroll: boolean;
};
export declare function fitToContent(textarea: HTMLTextAreaElement, maxRows: number): void;
