import React from 'react';
import { type MdBlock, type MdInline } from '../internal/markdown';
export type { MdBlock, MdInline };
export interface MarkdownProps {
    /** Prefixes the ids of the code blocks: `${id}-code-0`, `${id}-code-1` */
    id: string;
    /** The message's markdown. Only a subset is read; the rest shows as text, and HTML is never run. */
    text: string;
    /**
     * The element a `#` heading becomes; `##` and `###` go one level down, never past h4.
     * Pick the level under the heading the message sits beneath, so the page's outline holds.
     */
    headingLevel?: 2 | 3;
    /** The size of paragraphs and lists */
    size?: 'body1' | 'body2';
}
/**
 * A message's markdown set in ODS parts: Heading, Paragraph, List, CodeBlock, Link and Line. The subset is
 * headings (`#` to `###`), lists one level deep, fenced code, rules, bold, italic, inline code and links.
 * A table shows as a code block named 'Table', an image as its alt text, and HTML as text. Only http, https
 * and mailto links become links. A fence that is still open (a reply still streaming) runs to the end.
 */
export default function Markdown({ id, text, headingLevel, size }: MarkdownProps): React.JSX.Element;
export { Markdown };
