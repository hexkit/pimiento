import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductOptionSelection } from '../../../products/domain/models/ProductOptionSelection.js';
import { type ProductVariantOptionValue } from '../models/ProductVariantOptionValue.js';
import { findProductVariantOptionValues } from './findProductVariantOptionValues.js';

describe(findProductVariantOptionValues, () => {
  describe.each<
    [
      string,
      ProductOptionSelection[],
      string[],
      ProductVariantOptionValue[] | undefined,
    ]
  >([
    ['no options and no values', [], [], []],
    [
      'a value of each option',
      [
        { optionId: 'size', valueIds: ['s', 'm'] },
        { optionId: 'colour', valueIds: ['red'] },
      ],
      ['RED', 's'],
      [
        { optionId: 'size', valueId: 's' },
        { optionId: 'colour', valueId: 'red' },
      ],
    ],
    [
      'an option without value',
      [
        { optionId: 'size', valueIds: ['s', 'm'] },
        { optionId: 'colour', valueIds: ['red'] },
      ],
      ['s'],
      undefined,
    ],
    [
      'two values of an option',
      [
        { optionId: 'size', valueIds: ['s', 'm'] },
        { optionId: 'colour', valueIds: ['red'] },
      ],
      ['s', 'm'],
      undefined,
    ],
    [
      'a value of no option',
      [
        { optionId: 'size', valueIds: ['s', 'm'] },
        { optionId: 'colour', valueIds: ['red'] },
      ],
      ['s', 'red', 'blue'],
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      optionsFixture: ProductOptionSelection[],
      optionValueIdsFixture: string[],
      expected: ProductVariantOptionValue[] | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findProductVariantOptionValues(
            optionsFixture,
            optionValueIdsFixture,
          );
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
