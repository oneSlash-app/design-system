// SearchDialog's pure helper, kept out of the public API (index.ts and the package exports do not reach internal/)

export type HighlightPart = { text: string; match: boolean };

const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Splits `text` on the words of `query` (split on white space), ignoring case. Every regex character in a word is
// taken literally, so 'c++ (beta)' marks 'c++' and '(beta)'. Longer words are tried first, so 'plan' and 'planning'
// mark all of 'planning'. Empty parts are left out.
export function highlightParts(text: string, query: string): HighlightPart[] {
  const words = query.trim().split(/\s+/).filter(Boolean);
  if (!text) return [];
  if (words.length === 0) return [{ text, match: false }];
  const pattern = new RegExp(`(${words.sort((a, b) => b.length - a.length).map(escape).join('|')})`, 'gi');
  // With one capture group, split puts each match at an odd index
  return text
    .split(pattern)
    .map((part, i) => ({ text: part, match: i % 2 === 1 }))
    .filter((part) => part.text !== '');
}
