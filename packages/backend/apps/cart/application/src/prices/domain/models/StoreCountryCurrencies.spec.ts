import { beforeAll, describe, expect, it } from 'vitest';

import { PriceFixtures } from '../../application/fixtures/PriceFixtures.js';
import { StoreCountryCurrencies } from './StoreCountryCurrencies.js';

describe(StoreCountryCurrencies, () => {
  let storeCountryCurrencies: StoreCountryCurrencies;

  beforeAll(() => {
    storeCountryCurrencies = new StoreCountryCurrencies();

    storeCountryCurrencies.set(
      { countryCode: 'ES', storeId: 'store' },
      PriceFixtures.anyCurrency,
    );
  });

  describe('.find', () => {
    describe.each<[string, string, string, unknown]>([
      ['a country the store serves', 'store', 'ES', PriceFixtures.anyCurrency],
      ['another country', 'store', 'FR', null],
      ['another store', 'another-store', 'ES', null],
    ])(
      'having %s',
      (_: string, storeId: string, countryCode: string, expected: unknown) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = storeCountryCurrencies.find({ countryCode, storeId });
          });

          it('should return the expected currency', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
