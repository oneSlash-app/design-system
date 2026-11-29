type ClipboardLike = {
    writeText?: (text: string) => Promise<void>;
} | null | undefined;
export declare function copyText(clipboard: ClipboardLike, text: string): Promise<boolean>;
export {};
