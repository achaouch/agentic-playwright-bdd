export type SortDirection = 'asc' | 'desc';

/** Tells whether numbers are ordered in the given direction (ties allowed). */
export function isSortedNumbers(values: readonly number[], direction: SortDirection): boolean {
  return values.every((value, index) => {
    const previous = values[index - 1];
    if (previous === undefined) return true;
    return direction === 'asc' ? previous <= value : previous >= value;
  });
}

/** Tells whether strings are ordered in the given direction, case-insensitively. */
export function isSortedStrings(values: readonly string[], direction: SortDirection): boolean {
  const collator = new Intl.Collator('en', { sensitivity: 'base' });
  return values.every((value, index) => {
    const previous = values[index - 1];
    if (previous === undefined) return true;
    const order = collator.compare(previous, value);
    return direction === 'asc' ? order <= 0 : order >= 0;
  });
}
