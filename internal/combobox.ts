// The search field that drives a list, kept out of the public API (index.ts and the package exports do not reach internal/).
// Focus stays in the field: the field is `role="combobox"`, points at the list with `aria-controls` and at the
// highlighted row with `aria-activedescendant`. The arrows move the highlight and stop at the ends, Enter picks the
// highlighted row, and Escape is the Modal's (it closes the dialog). The same pattern as the quick-switcher example.

export function comboboxProps({ listId, open, activeId }: { listId: string; open: boolean; activeId?: string }) {
  return {
    role: 'combobox' as const,
    'aria-autocomplete': 'list' as const,
    'aria-expanded': open,
    'aria-controls': open ? listId : undefined,
    'aria-activedescendant': open ? activeId : undefined,
  };
}

// What a key in the field does with `count` rows and row `active` highlighted: move the highlight, pick a row, or nothing.
// An input method (Korean, Japanese, Chinese) uses Enter and the arrows while it composes, so they are left to it.
export function comboboxKey(
  e: { key: string; isComposing?: boolean; keyCode?: number },
  active: number,
  count: number,
): { move: number } | { pick: number } | null {
  if (e.isComposing || e.keyCode === 229 || count === 0) return null;
  const at = Math.min(Math.max(active, 0), count - 1);
  if (e.key === 'ArrowDown') return { move: Math.min(at + 1, count - 1) };
  if (e.key === 'ArrowUp') return { move: Math.max(at - 1, 0) };
  if (e.key === 'Enter') return { pick: at };
  return null;
}
