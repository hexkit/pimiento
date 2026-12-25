import { beforeAll, describe, expect, it } from 'vitest';

import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { ProductTermFixtures } from '../fixtures/ProductTermFixtures.ts';
import { type ProductTerm } from '../models/ProductTerm.ts';
import { buildProductTermChoices } from './buildProductTermChoices.ts';

describe(buildProductTermChoices, () => {
  describe.each<[string, ProductTerm[], SelectChoice[]]>([
    ['no terms', [], []],
    [
      'a term',
      [ProductTermFixtures.anyTag],
      [
        {
          label: ProductTermFixtures.anyTag.value,
          value: ProductTermFixtures.anyTag.id,
        },
      ],
    ],
  ])(
    'having %s',
    (_: string, inputFixture: ProductTerm[], expected: SelectChoice[]) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildProductTermChoices(inputFixture);
        });

        it('should return the choices', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
