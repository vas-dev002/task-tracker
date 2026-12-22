/**
 * A unique title of exactly `length` characters: `prefix` padded with `x`.
 * Not a step file — the `When` steps share this one implementation.
 */
export function titleOfLength(prefix: string, length: number): string {
  return prefix + 'x'.repeat(Math.max(0, length - prefix.length));
}
