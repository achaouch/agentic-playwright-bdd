/**
 * Reference data of the seeded Toolshop catalog. Only stable, business-level facts
 * live here; volatile values (ids, prices, stock) are resolved through the API at runtime.
 */

/** Sort options of the catalog: visible label → API `sort` parameter. */
export const SORT_OPTIONS = {
  'Name (A - Z)': 'name,asc',
  'Name (Z - A)': 'name,desc',
  'Price (High - Low)': 'price,desc',
  'Price (Low - High)': 'price,asc',
} as const;

export type SortLabel = keyof typeof SORT_OPTIONS;

export const TOP_LEVEL_CATEGORIES = [
  'Hand Tools',
  'Power Tools',
  'Other',
  'Special Tools',
] as const;

export type TopLevelCategory = (typeof TOP_LEVEL_CATEGORIES)[number];

/** Payment methods offered at checkout (visible labels). */
export const PAYMENT_METHODS = [
  'Bank Transfer',
  'Cash on Delivery',
  'Credit Card',
  'Buy Now Pay Later',
  'Gift Card',
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
