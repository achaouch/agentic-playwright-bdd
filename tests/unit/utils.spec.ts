import { expect, test } from '@playwright/test';
import { isSortedNumbers, isSortedStrings } from '@utils/collections';
import { parseMoney, roundToCents } from '@utils/money';

test.describe('utils: money', () => {
  for (const [text, expected] of [
    ['$14.15', 14.15],
    ['14.15', 14.15],
    ['$1,234.50', 1234.5],
    ['€ 9,99', 9.99],
    [' $ 3 ', 3],
  ] as const) {
    test(`parses "${text}" as ${expected}`, () => {
      expect(parseMoney(text)).toBe(expected);
    });
  }

  test('returns NaN when there is no amount', () => {
    expect(parseMoney('Out of stock')).toBeNaN();
  });

  test('rounds to cents without floating-point drift', () => {
    expect(roundToCents(0.1 + 0.2)).toBe(0.3);
    expect(roundToCents(14.15 * 3)).toBe(42.45);
  });
});

test.describe('utils: sort checks', () => {
  test('detects numeric order, ties included', () => {
    expect(isSortedNumbers([1, 2, 2, 5], 'asc')).toBe(true);
    expect(isSortedNumbers([5, 2, 2, 1], 'desc')).toBe(true);
    expect(isSortedNumbers([1, 3, 2], 'asc')).toBe(false);
    expect(isSortedNumbers([], 'asc')).toBe(true);
  });

  test('detects alphabetical order case-insensitively', () => {
    expect(isSortedStrings(['adjustable', 'Bolt', 'claw'], 'asc')).toBe(true);
    expect(isSortedStrings(['claw', 'Bolt', 'adjustable'], 'desc')).toBe(true);
    expect(isSortedStrings(['Bolt', 'adjustable'], 'asc')).toBe(false);
  });
});
