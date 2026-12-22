/**
 * A unique title of exactly `length` characters: `prefix` padded with `x`.
 *
 * Not a step file, and deliberately outside `steps/*.ts` so the kit does not
 * load it as a step definition or require a scenario tag for it. The `When`
 * steps of the three length scenarios share this one implementation.
 */
export function titleOfLength(prefix: string, length: number): string {
  return prefix + 'x'.repeat(Math.max(0, length - prefix.length));
}
