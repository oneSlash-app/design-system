import React from 'react';
export interface PickerPerson {
    id: string;
    name: string;
    email?: string;
    imgUrl?: string;
    /**
     * Why this person cannot be picked, in a word or two, such as 'Has access'. The list still shows them, greyed,
     * with these words, so nobody concludes they are missing. The arrows skip the row.
     */
    unavailable?: string;
    /** Set by the picker on an address that matches no one in `people` (with `allowEmail`). Its `id`, `name` and `email` are the address. */
    isAddress?: boolean;
}
interface PeoplePickerProps {
    /** The field's id. The label points at it, and the list and the help text take their ids from it. */
    id: string;
    label: string;
    /**
     * Everyone who can be found. The picker finds the matches itself: a word of the name starts with what was
     * typed, or the email does. It shows at most 8, and leaves out the people already picked. For a workspace too
     * large to hold, pass the server's matches for the current `query`.
     */
    people: PickerPerson[];
    /** Who is picked, in order. Each one shows as a chip in the field. */
    value: PickerPerson[];
    onChange: (value: PickerPerson[]) => void;
    /** The text being typed. The caller holds it, so it can clear it, or show a problem with text left in the field. */
    query: string;
    onQueryChange: (query: string) => void;
    /**
     * Also takes the address of someone who is not in `people`, such as a person outside the workspace in a
     * share dialog. A typed address that matches no one shows as a row of its own. Enter or a comma makes it a
     * chip, and a paste of several addresses makes a chip for each. Default false: only people in `people`.
     */
    allowEmail?: boolean;
    /** With `allowEmail`: the line under an address that matches no one, such as 'Not in Acme. They get an invite.' */
    emailNote?: string;
    /** Shown in place of the list when nothing matches. Default 'No one matches.' */
    noMatchText?: string;
    /** A caption under the field. While `error` is true the error text replaces it. */
    helperText?: string;
    error?: boolean;
    /** Message shown under the field when `error` is true */
    errorText?: string;
    /** The field keeps focus and its normal colors, but nothing can be typed, picked or removed: while a request runs. */
    readOnly?: boolean;
    disabled?: boolean;
    /** Shown while nothing is picked and nothing is typed */
    placeholder?: string;
}
/**
 * A field that suggests people as you type and holds a chip for each one picked. Focus stays in the field: it is
 * a combobox that points at the list, as in the case 'Mention list'. Up and Down move the highlight, Enter picks,
 * Escape closes the list only, and Tab moves on without picking. In an empty field Backspace moves to the last
 * chip, and a second press removes it; Left and Right move along the chips. One hidden status line says each
 * change. A ref lands on the `<input>`, so a screen can put focus back in the field.
 */
declare const PeoplePicker: React.ForwardRefExoticComponent<PeoplePickerProps & React.RefAttributes<HTMLInputElement>>;
export default PeoplePicker;
export { PeoplePicker };
