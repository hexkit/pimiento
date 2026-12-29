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

import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { listTaxItems } from './listTaxItems.ts';
import { searchTaxItems } from './taxItemHttpApi.ts';

describe(listTaxItems, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (searchTaxItems as Mock).mockResolvedValueOnce({
        isSuccess: true,
        value: TaxZoneFixtures.anyPage,
      });

      result = await listTaxItems(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'taxZone',
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchTaxItems() with the largest page', () => {
      expect(searchTaxItems).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'taxZone',
        { page: 1, pageSize: 50 },
      );
    });

    it('should return the items', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: [TaxZoneFixtures.any],
      });
    });
  });
});
