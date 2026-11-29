// CopyField's clipboard write, kept out of the public API.

type ClipboardLike = { writeText?: (text: string) => Promise<void> } | null | undefined;

// True only after the clipboard accepted the text. A missing clipboard, a refusal and a throw all give false.
export async function copyText(clipboard: ClipboardLike, text: string): Promise<boolean> {
  if (!clipboard || typeof clipboard.writeText !== 'function') return false;
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
