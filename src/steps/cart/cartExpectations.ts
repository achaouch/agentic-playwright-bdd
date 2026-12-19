import type { Product } from '@api/schemas';
import type { CartLine, ScenarioContext } from '@fixtures/index';
import { roundToCents } from '@utils/money';

/*
 * The expected cart lives in the scenario context and is updated by every step that
 * changes the cart. Then steps compare the UI (and invoices) against it, so totals are
 * computed independently from what the application displays.
 */

/** Records an addition in the expected cart, merging with an existing line. */
export function expectAddition(ctx: ScenarioContext, product: Product, quantity: number): void {
  const lines = ctx.find('cartLines') ?? [];
  const existing = lines.find((line) => line.productId === product.id);
  if (existing) {
    existing.quantity += quantity;
  } else {
    lines.push({ productId: product.id, name: product.name, unitPrice: product.price, quantity });
  }
  ctx.set('cartLines', lines);
}

/** First line of the expected cart (in the order the products were added). */
export function firstLine(ctx: ScenarioContext): CartLine {
  const [line] = ctx.get('cartLines');
  if (!line) throw new Error('The expected cart is empty');
  return line;
}

/** Total the cart must show: sum of unit price × quantity, rounded to cents. */
export function expectedTotal(lines: readonly CartLine[]): number {
  return roundToCents(lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0));
}
