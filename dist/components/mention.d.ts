import React from 'react';
interface MentionProps {
    /** The name after the @: a person, or the agent ('Acme Agent') */
    name: string;
    /** The reader is the one named. It stands out more, and a screen reader hears '(you)'. Default false. */
    self?: boolean;
    /** Makes the mention a link, e.g. to the person's profile. A path goes through `next/link`. */
    href?: string;
}
/**
 * A name in running text that points at a person or the agent, such as '@Dana Lee' in a message.
 * It sits inside a `Paragraph` and wraps with the line. A mention of the reader has the accent fill and
 * heavier text, and hidden text '(you)', so color is never the only sign.
 */
export default function Mention({ name, self, href }: MentionProps): React.JSX.Element;
export { Mention };
