/**
 * Reference data of the seeded Toolshop catalog. Only stable, business-level facts
 * live here; volatile values (ids, prices, stock) are resolved through the API at runtime.
 */

/**
 * Filters the storefront applies before the shopper touches anything: the price slider
 * starts at 1–100 and rentals live on their own page. Catalog oracles must apply them too.
 */
export const STOREFRONT_DEFAULT_FILTERS = {
  priceRange: [1, 100],
  isRental: false,
} as const;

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

/** Payment methods offered at checkout: visible label → submitted value. */
export const PAYMENT_METHODS = {
  'Bank Transfer': 'bank-transfer',
  'Cash on Delivery': 'cash-on-delivery',
  'Credit Card': 'credit-card',
  'Buy Now Pay Later': 'buy-now-pay-later',
  'Gift Card': 'gift-card',
} as const;

export type PaymentMethod = keyof typeof PAYMENT_METHODS;
export const PAYMENT_METHOD_LABELS = Object.keys(PAYMENT_METHODS) as PaymentMethod[];
