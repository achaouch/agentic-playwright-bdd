/**
 * Parses a displayed amount such as `$1,234.50`, `14.15` or `€ 9,99` into a number.
 * Returns `NaN` when the text holds no amount, so callers can detect bad input.
 */
export function parseMoney(text: string): number {
  const cleaned = text.replace(/[^\d.,-]/g, '');
  if (cleaned === '') return Number.NaN;
  // A trailing ",dd" is a decimal comma (EU format); other commas are thousand separators.
  const normalized = /,\d{2}$/.test(cleaned)
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned.replace(/,/g, '');
  return Number.parseFloat(normalized);
}

/** Rounds a monetary amount to cents, avoiding floating-point drift in totals. */
export function roundToCents(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/** Formats an amount the way the shop displays it, e.g. `42.5` → `$42.50`. */
export function formatMoney(amount: number): string {
  return `$${roundToCents(amount).toFixed(2)}`;
}
