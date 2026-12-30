import { beforeAll, describe, expect, it } from 'vitest';

import { IndexedProductFindQueryFixtures } from '../fixtures/IndexedProductFindQueryFixtures.js';
import { type IndexedProductFindQuery } from '../models/IndexedProductFindQuery.js';
import { isValidIndexedProductFindQuery } from './isValidIndexedProductFindQuery.js';

describe(isValidIndexedProductFindQuery, () => {
  describe.each<[string, Partial<IndexedProductFindQuery>, boolean]>([
    ['no text', {}, true],
    ['a text of 200 characters', { filters: { text: 'a'.repeat(200) } }, true],
    ['a text of 201 characters', { filters: { text: 'a'.repeat(201) } }, false],
    [
      'price limits',
      {
        filters: {
          lowestPrice: {
            currencyCode: 'eur',
            maximum: { decimals: 8, value: 1n },
            minimum: { decimals: 0, value: 0n },
          },
        },
      },
      true,
    ],
    [
      'a negative minimum price',
      {
        filters: {
          lowestPrice: {
            currencyCode: 'eur',
            minimum: { decimals: 2, value: -1n },
          },
        },
      },
      false,
    ],
    [
      'a maximum price with negative decimals',
      {
        filters: {
          lowestPrice: {
            currencyCode: 'eur',
            maximum: { decimals: -1, value: 1n },
          },
        },
      },
      false,
    ],
    [
      'a maximum price with 9 decimals',
      {
        filters: {
          lowestPrice: {
            currencyCode: 'eur',
            maximum: { decimals: 9, value: 1n },
          },
        },
      },
      false,
    ],
    ['a page below 1', { pagination: { page: 0, pageSize: 10 } }, false],
    [
      'the last reachable page',
      { pagination: { page: 200, pageSize: 50 } },
      true,
    ],
    [
      'a page after the last reachable one',
      { pagination: { page: 201, pageSize: 50 } },
      false,
    ],
  ])(
    'having %s',
    (
      _: string,
      queryFixture: Partial<IndexedProductFindQuery>,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidIndexedProductFindQuery(
            IndexedProductFindQueryFixtures.with({
              ...queryFixture,
            }),
          );
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
