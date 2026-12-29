import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./taxItemHttpApi.ts'), () => ({
  searchTaxItems: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { type TaxItemKind } from '../models/TaxItemKind.ts';
import { findTaxItem } from './findTaxItem.ts';
import { searchTaxItems } from './taxItemHttpApi.ts';

describe(findTaxItem, () => {
  describe('when called, and searchTaxItems() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (searchTaxItems as Mock).mockResolvedValueOnce(
        HttpApiResultFixtures.anyFailure,
      );

      result = await findTaxItem(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'taxZone',
        TaxZoneFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });

  describe('when called, and searchTaxItems() resolves an item', () => {
    let result: unknown;

    beforeAll(async () => {
      (searchTaxItems as Mock).mockResolvedValueOnce({
        isSuccess: true,
        value: TaxZoneFixtures.anyPage,
      });

      result = await findTaxItem(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'taxZone',
        TaxZoneFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchTaxItems() with the id', () => {
      expect(searchTaxItems).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'taxZone',
        { ids: [TaxZoneFixtures.any.id], page: 1, pageSize: 1 },
      );
    });

    it('should return the item', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: TaxZoneFixtures.any,
      });
    });
  });

  describe.each<[TaxItemKind, HttpApiFailureCode]>([
    ['tax', 'tax-not-found'],
    ['taxRequirement', 'tax-requirement-not-found'],
    ['taxZone', 'tax-zone-not-found'],
  ])(
    'having kind "%s"',
    (kindFixture: TaxItemKind, expectedCode: HttpApiFailureCode) => {
      describe('when called, and searchTaxItems() resolves no items', () => {
        let result: unknown;

        beforeAll(async () => {
          (searchTaxItems as Mock).mockResolvedValueOnce({
            isSuccess: true,
            value: { items: [], page: 1, pageSize: 1 },
          });

          result = await findTaxItem(
            SessionFixtures.any.accessToken,
            StoreFixtures.any.id,
            kindFixture,
            'missing-id',
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return that it was not found', () => {
          expect(result).toStrictEqual({
            code: expectedCode,
            isSuccess: false,
          });
        });
      });
    },
  );
});
