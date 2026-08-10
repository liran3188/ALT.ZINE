/**
 * Generates a short, collision-resistant id for locally created notes.
 * Time-based prefix keeps ids roughly sortable; random suffix avoids clashes
 * when several notes are created within the same millisecond.
 */
export const createId = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
