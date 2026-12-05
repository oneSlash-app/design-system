# A setting saves in place, or with one Save Button

A person changes a setting.

For: a marketing site, an app

## Answer

A control that stands alone saves as soon as it changes: a `Switch`, a choice in a `RadioGroup` or a `Select`, or a picture the person chooses. It shows nothing on success, because the control already shows the new value. While the request runs it is busy: a `Switch` takes `busy`, and a `RadioGroup` or `Select` is disabled. If the save fails, the control goes back to its old value and says why next to itself: in a Switch's `error`, in the error line of its `FormField`, or in an inline error `Alert` under a control with no visible label, such as a role in a row. A group of fields that belong together, such as a name, a profile, instructions or a budget, has one Save Button for the whole group. The Button is `loading` while it saves, keeps its label, then reads 'Saved' for 2 seconds. It is disabled while nothing has changed. A group that fails to save follows the rule 'A form error shows next to the problem'. Leaving with unsaved changes follows the case 'Unsaved changes'. Never mix both in one group: a Switch beside a Save Button leaves the person unsure which one is saved. Never show a toast for a setting saved in place. The one exception is a setting chosen from a menu: the menu closes, so a failed save shows in a toast and the control goes back to its old value. A person who cannot change a setting sees it read-only, with one line that says who can change it.

## Why

A control that saves by itself needs no button, and a group needs one place to say it is saved. Mixing the two makes people guess what is saved and what is not.

## Do

- Save a `Switch`, a `RadioGroup` or a `Select` that stands alone as soon as it changes.
- Set the Switch `busy`, or disable the `RadioGroup` or `Select`, while the request runs, and show nothing when it works.
- Put the old value back when a save fails, and say why next to the control: 'Could not save. Try again.'
- Give a group of fields that belong together one Save Button.
- Show `loading` on the Save Button while it saves, keep its label, then show 'Saved' for 2 seconds.
- Keep the Save Button `state="disabled"` while nothing has changed.
- Show a failed group save as the rule 'A form error shows next to the problem' says.
- Follow the case 'Unsaved changes' when the person leaves a group with changes.
- Show a setting the person cannot change as read-only, with one line that says who can: 'Only owners can change this.'

## Don't

- Do not mix a control that saves on change and a Save Button in one group.
- Do not show a toast for a setting saved in place, except a failed save of a setting chosen from a menu.
- Do not change the Button's label while it is loading, such as to 'Saving…'.
- Do not leave a failed save without a message.
- Do not use a `Checkbox` for an on/off setting that saves on change. Use a `Switch`.

## Native

On Apple use the system `Toggle` and `Picker` that save as they change, and a `Form` with one Save Button for a group of fields. On Android use a `Switch`.
