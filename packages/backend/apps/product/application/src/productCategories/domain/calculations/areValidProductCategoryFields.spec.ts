import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductCategoryFields } from '../models/ProductCategoryFields.js';
import { areValidProductCategoryFields } from './areValidProductCategoryFields.js';

describe(areValidProductCategoryFields, () => {
  describe.each<[string, ProductCategoryFields, boolean]>([
    [
      'no fields',
      {
        description: undefined,
        handle: undefined,
        name: undefined,
        rank: undefined,
      },
      true,
    ],
    [
      'every field',
      { description: 'To wear', handle: 'clothing', name: 'Clothing', rank: 1 },
      true,
    ],
    [
      'an empty description',
      { description: '', handle: undefined, name: undefined, rank: undefined },
      true,
    ],
    [
      'a description of 2001 characters',
      {
        description: 'a'.repeat(2001),
        handle: undefined,
        name: undefined,
        rank: undefined,
      },
      false,
    ],
    [
      'an invalid handle',
      {
        description: undefined,
        handle: 'A b',
        name: undefined,
        rank: undefined,
      },
      false,
    ],
    [
      'an empty name',
      { description: undefined, handle: undefined, name: '', rank: undefined },
      false,
    ],
    [
      'a name of 129 characters',
      {
        description: undefined,
        handle: undefined,
        name: 'a'.repeat(129),
        rank: undefined,
      },
      false,
    ],
    [
      'a negative rank',
      { description: undefined, handle: undefined, name: undefined, rank: -1 },
      false,
    ],
  ])(
    'having %s',
    (_: string, fieldsFixture: ProductCategoryFields, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = areValidProductCategoryFields(fieldsFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
