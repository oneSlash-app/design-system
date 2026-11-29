// Checks a set of files against what a DropZone accepts. Pure, so it can be tested without a browser.

export type FileRejection = { name: string; reason: 'type' | 'size' | 'count' };

type FileInfo = { name: string; type: string; size: number };

interface CheckOptions {
  /** MIME types ('image/png'), wildcards ('image/*') or extensions ('.pdf'). Left out, every file is accepted. */
  accept?: string[];
  /** The largest file, in bytes */
  maxBytes?: number;
  multiple: boolean;
  /** With `multiple`: the most files in one choice. Left out, no limit. */
  maxFiles?: number;
}

function matchesType(file: FileInfo, pattern: string): boolean {
  const p = pattern.trim().toLowerCase();
  if (!p) return false;
  const name = file.name.toLowerCase();
  if (p.startsWith('.')) return name.endsWith(p);
  // A file with no type (some systems give none) is matched by extension only
  if (!file.type) return false;
  const type = file.type.toLowerCase();
  if (p.endsWith('/*')) return type.startsWith(p.slice(0, -1));
  return type === p;
}

/**
 * Returns the indexes of the files to keep and the files to refuse with a reason. A wrong type or a file over
 * `maxBytes` is refused as `type` or `size`. A good file past the number allowed (one, unless `multiple`; then
 * `maxFiles`) is refused as `count`, in order.
 */
export function checkFiles(files: FileInfo[], { accept, maxBytes, multiple, maxFiles }: CheckOptions): { accepted: number[]; rejected: FileRejection[] } {
  const limit = multiple ? (maxFiles ?? Infinity) : 1;
  const accepted: number[] = [];
  const rejected: FileRejection[] = [];
  files.forEach((file, index) => {
    if (accept && accept.length > 0 && !accept.some((p) => matchesType(file, p))) {
      rejected.push({ name: file.name, reason: 'type' });
    } else if (maxBytes !== undefined && file.size > maxBytes) {
      rejected.push({ name: file.name, reason: 'size' });
    } else if (accepted.length >= limit) {
      rejected.push({ name: file.name, reason: 'count' });
    } else {
      accepted.push(index);
    }
  });
  return { accepted, rejected };
}
