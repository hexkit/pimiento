import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type StoreCountry } from '../../domain/models/StoreCountry.js';
import { PriceFixtures } from '../fixtures/PriceFixtures.js';
import { CountryCurrencyFindQuery } from '../models/CountryCurrencyFindQuery.js';
import { type CountryCurrencyFinder } from '../services/CountryCurrencyFinder.js';
import { CountryCurrencyFindQueryHandler } from './CountryCurrencyFindQueryHandler.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');
const STORE_COUNTRY_FIXTURE: StoreCountry = {
  countryCode: 'ES',
  storeId: '00000002-0000-4000-8000-000000000000',
};

describe(CountryCurrencyFindQueryHandler, () => {
  let countryCurrencyFinderMock: Mocked<CountryCurrencyFinder>;
  let countryCurrencyFindQueryHandler: CountryCurrencyFindQueryHandler;

  beforeAll(() => {
    countryCurrencyFinderMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    } as Partial<
      Mocked<CountryCurrencyFinder>
    > as Mocked<CountryCurrencyFinder>;
    countryCurrencyFindQueryHandler = new CountryCurrencyFindQueryHandler(
      countryCurrencyFinderMock,
    );
  });

  describe('.handle', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
          PriceFixtures.anyCurrency,
        );
        result = await countryCurrencyFindQueryHandler.handle(
          new CountryCurrencyFindQuery({
            deadline: DEADLINE_FIXTURE,
            filters: STORE_COUNTRY_FIXTURE,
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find the currency before the deadline', () => {
        expect(
          countryCurrencyFinderMock.findOne,
        ).toHaveBeenCalledExactlyOnceWith(
          STORE_COUNTRY_FIXTURE,
          DEADLINE_FIXTURE,
        );
      });

      it('should return it', () => {
        expect(result).toStrictEqual(PriceFixtures.anyCurrency);
      });
    });
  });
});
