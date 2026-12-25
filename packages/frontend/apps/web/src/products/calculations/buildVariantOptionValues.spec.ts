import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductVariant } from '@pimiento/backend-http';

import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.ts';
import { ProductVariantFixtures } from '../fixtures/ProductVariantFixtures.ts';
import { type VariantOptionValue } from '../models/VariantOptionValue.ts';
import { buildVariantOptionValues } from './buildVariantOptionValues.ts';

describe(buildVariantOptionValues, () => {
  describe.each<[string, ProductVariant, VariantOptionValue[]]>([
    [
      'a variant with a value of one option',
      ProductVariantFixtures.any,
      [
        {
          optionId: ProductOptionFixtures.any.id,
          optionTitle: 'Color',
          value: 'Red',
        },
        {
          optionId: ProductOptionFixtures.withTitleSize.id,
          optionTitle: 'Size',
          value: undefined,
        },
      ],
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: ProductVariant,
      expected: VariantOptionValue[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildVariantOptionValues(inputFixture, [
            ProductOptionFixtures.any,
            ProductOptionFixtures.withTitleSize,
          ]);
        });

        it('should return the value of each option, or undefined', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
