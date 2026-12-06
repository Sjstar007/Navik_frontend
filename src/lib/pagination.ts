export type PageWindowToken = number | 'ellipsis';

/**
 * Builds a compact windowed page list (e.g. [1, 'ellipsis', 4, 5, 6, 'ellipsis', 12]).
 */
export function getPaginationWindow(page: number, totalPages: number): PageWindowToken[] {
  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotal);

  if (safeTotal <= 7) {
    return Array.from({ length: safeTotal }, (_, i) => i + 1);
  }

  const tokens: PageWindowToken[] = [1];
  const left = Math.max(2, safePage - 1);
  const right = Math.min(safeTotal - 1, safePage + 1);

  if (left > 2) {
    tokens.push('ellipsis');
  }

  for (let p = left; p <= right; p += 1) {
    tokens.push(p);
  }

  if (right < safeTotal - 1) {
    tokens.push('ellipsis');
  }

  tokens.push(safeTotal);
  return tokens;
}

/**
 * Formats 1-based item range ("1–20 of 112") cleanly.
 */
export function formatPageRange(
  page: number,
  pageSize: number,
  totalItems: number,
): {
  start: number;
  end: number;
} {
  if (totalItems <= 0) return { start: 0, end: 0 };
  const start = Math.min((page - 1) * pageSize + 1, totalItems);
  const end = Math.min(page * pageSize, totalItems);
  return { start, end };
}
