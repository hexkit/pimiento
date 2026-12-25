import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductVariantOptionValue } from '../models/ProductVariantOptionValue.js';
import { buildOptionsKey } from './buildOptionsKey.js';

describe(buildOptionsKey, () => {
  describe.each<[string, ProductVariantOptionValue[], string]>([
    ['no option values', [], ''],
    [
      'unsorted option values',
      [
        { optionId: 'a', valueId: '2' },
        { optionId: 'b', valueId: '1' },
      ],
      '1,2',
    ],
  ])(
    'having %s',
    (
      _: string,
      optionValuesFixture: ProductVariantOptionValue[],
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildOptionsKey(optionValuesFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
