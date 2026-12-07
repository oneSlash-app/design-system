// A short spoken name for a group: up to three names, then two and a count.
export function peopleLabel(names: string[]): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  if (names.length === 3) return `${names[0]}, ${names[1]} and ${names[2]}`;
  return `${names[0]}, ${names[1]} and ${names.length - 2} others`;
}

// What the people picker needs to know about a person.
export interface PersonLike {
  id: string;
  name: string;
  email?: string;
}

// A small check: some text, an @, then some text, with no spaces. The server has the last word.
export function looksLikeEmail(text: string): boolean {
  return /^[^@\s,;]+@[^@\s,;]+$/.test(text);
}

// The people a query finds, at most `max`, in the order given: a word of the name starts with the query, or the
// email does. Case is ignored. People whose id is in `picked` are left out. An empty query finds no one.
export function matchPeople<P extends PersonLike>(people: P[], query: string, picked: string[] = [], max = 8): P[] {
  const q = query.trim().toLowerCase();
  if (q === '') return [];
  return people
    .filter((p) => !picked.includes(p.id))
    .filter((p) => p.name.toLowerCase().split(/\s+/).some((word) => word.startsWith(q)) || p.name.toLowerCase().startsWith(q) || (p.email ?? '').toLowerCase().startsWith(q))
    .slice(0, max);
}

// The addresses in a pasted text, split by commas, semicolons, spaces or new lines, lower-cased, each once.
// Null when the text holds fewer than two parts or a part that is not an address: the paste is then plain text.
export function pastedAddresses(text: string): string[] | null {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  if (parts.length < 2 || !parts.every(looksLikeEmail)) return null;
  return Array.from(new Set(parts.map((part) => part.toLowerCase())));
}
