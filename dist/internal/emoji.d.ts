export type EmojiEntry = {
    char: string;
    name: string;
    keywords: string[];
};
export type EmojiGroup = {
    id: string;
    label: string;
    emojis: EmojiEntry[];
};
export declare const quickEmoji: EmojiEntry[];
export declare const emojiGroups: EmojiGroup[];
export declare function searchEmoji(groups: EmojiGroup[], query: string): EmojiEntry[];
