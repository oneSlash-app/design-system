import React from 'react';
interface CopyFieldProps {
    id: string;
    label: string;
    value: string;
    /** The button's words. Defaults to "Copy". */
    copyLabel?: string;
    /** The button's words for 2 seconds after the text is on the clipboard. Defaults to "Copied". */
    copiedLabel?: string;
    /** A monospace font, for keys and addresses */
    mono?: boolean;
    /** `once` adds the line "Copy it now. You will not see it again." under the field, for a secret shown a single time */
    reveal?: 'once';
}
/**
 * A read-only field with a button at its right that copies its text. "Copied" shows only after the
 * browser accepted the text; when it refuses or has no clipboard, a line says to copy by hand.
 */
export default function CopyField({ id, label, value, copyLabel, copiedLabel, mono, reveal, }: CopyFieldProps): React.JSX.Element;
export { CopyField };
