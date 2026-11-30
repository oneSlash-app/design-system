export type MdInline = {
    type: 'text';
    text: string;
} | {
    type: 'strong' | 'em';
    children: MdInline[];
} | {
    type: 'code';
    text: string;
} | {
    type: 'link';
    href: string;
    children: MdInline[];
};
export type MdBlock = {
    type: 'heading';
    depth: 1 | 2 | 3;
    children: MdInline[];
} | {
    type: 'paragraph';
    children: MdInline[];
} | {
    type: 'list';
    ordered: boolean;
    items: MdBlock[][];
} | {
    type: 'code';
    language?: string;
    code: string;
    table?: boolean;
} | {
    type: 'rule';
};
/**
 * Only `http:`, `https:` and `mailto:` links, with the scheme in lower case. Anything else gives null:
 * `javascript:`, `data:`, `vbscript:`, relative paths, and any URL with a space or a control character
 * in it (which a browser would strip before it reads the scheme). Entities are never decoded.
 */
export declare function safeHref(href: string): string | null;
export declare function parseMarkdown(text: string): MdBlock[];
