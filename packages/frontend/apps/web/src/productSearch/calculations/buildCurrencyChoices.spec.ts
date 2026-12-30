import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductSearchResult } from '@pimiento/backend-http';

import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { buildCurrencyChoices } from './buildCurrencyChoices.ts';

describe(buildCurrencyChoices, () => {
  describe.each<[string, string, ProductSearchResult[], SelectChoice[]]>([
    [
      'the default currency and no products',
      'eur',
      [],
      [{ label: 'EUR', value: 'eur' }],
    ],
    [
      'another currency and a product',
      'gbp',
      [SearchFixtures.anyProduct],
      [
        { label: 'EUR', value: 'eur' },
        { label: 'GBP', value: 'gbp' },
        { label: 'USD', value: 'usd' },
      ],
    ],
  ])(
    'having %s',
    (
      _: string,
      currencyCodeFixture: string,
      productsFixture: ProductSearchResult[],
      expected: SelectChoice[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildCurrencyChoices(currencyCodeFixture, productsFixture);
        });

        it('should return each currency once', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
