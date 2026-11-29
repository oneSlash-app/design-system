import React, { type ReactNode } from 'react';
import { type FileRejection } from '../internal/dropZone';
export type { FileRejection };
interface DropZoneProps {
    /** Prefix for the ids: the group is `<id>`, the file input `<id>-input`, the label `<id>-label`, the hint `<id>-hint`. */
    id: string;
    /** Names the group, and is the large zone's first line ('Drop a picture here'). In `compact` it is read by screen readers only. */
    label: string;
    /** The Button that opens the file chooser. Default 'Choose File'. */
    buttonLabel?: string;
    /** What is allowed, in words ('JPG, PNG or WebP, up to 5 MB'). Also describes the Button. */
    hint?: string;
    /** MIME types ('image/png'), wildcards ('image/*') or extensions ('.pdf') */
    accept?: string[];
    /** The largest file, in bytes */
    maxBytes?: number;
    /** Default `false`: one file at a time */
    multiple?: boolean;
    /** With `multiple`: the most files in one choice */
    maxFiles?: number;
    /** Ignores drops and disables the Button */
    disabled?: boolean;
    /**
     * While the caller saves what was chosen: the Button shows `loading` (it keeps its label and focus and is announced
     * busy) and ignores presses, and a drop is taken from the page and ignored. Unlike `disabled`, focus stays on the Button.
     */
    loading?: boolean;
    /** `large` is a dashed box with an icon; `compact` is a row for `children` (such as a picture), the Button and the hint. Default `large`. */
    size?: 'large' | 'compact';
    /** The files that passed, from a drop or from the file chooser */
    onFiles: (files: File[]) => void;
    /**
     * The files that did not pass, each with a reason: `type`, `size` or `count`. The zone shows no error itself:
     * turn the reasons into words and show them under the zone, for instance through `FormField`.
     */
    onReject?: (rejections: FileRejection[]) => void;
    /** In `compact`: shown before the Button, such as a `UserImage` */
    children?: ReactNode;
    /**
     * The id of the caller's error or help text (from `FormField`'s `aria-describedby`). It describes the group and the
     * Button, so the error is read with the control.
     */
    'aria-describedby'?: string;
    /** `true` while the caller shows an error (from `FormField`'s `aria-invalid`) */
    'aria-invalid'?: boolean;
    /**
     * What a screen reader hears after a drop or a choice, in a polite live line that is never drawn. Left out, the zone
     * says what it added ('dana.png added', '2 files added') or that files were not added. Pass the caller's own error
     * words so a rejection is announced as the caller wrote it; pass them again as the error changes.
     */
    status?: string;
}
export default function DropZone({ id, label, buttonLabel, hint, accept, maxBytes, multiple, maxFiles, disabled, loading, size, onFiles, onReject, children, 'aria-describedby': describedBy, 'aria-invalid': invalid, status, }: DropZoneProps): React.JSX.Element;
