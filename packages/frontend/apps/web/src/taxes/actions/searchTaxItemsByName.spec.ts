import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../server/taxItemHttpApi.ts'), () => ({
  searchTaxItems: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { searchTaxItems } from '../server/taxItemHttpApi.ts';
import { searchTaxItemsByName } from './searchTaxItemsByName.ts';

describe(searchTaxItemsByName, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await searchTaxItemsByName(
        StoreFixtures.any.id,
        'taxZone',
        'Home',
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });

  describe('when called, and runWithSessionToken() resolves a page', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (searchTaxItems as Mock).mockResolvedValueOnce({
        isSuccess: true,
        value: TaxZoneFixtures.anyPage,
      });

      result = await searchTaxItemsByName(
        StoreFixtures.any.id,
        'taxZone',
        'Home',
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchTaxItems() with the first 5 matches of the store', () => {
      expect(searchTaxItems).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'taxZone',
        { nameLike: 'Home', page: 1, pageSize: 5 },
      );
    });

    it('should return only the ids and names', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: [{ id: TaxZoneFixtures.any.id, name: TaxZoneFixtures.any.name }],
      });
    });
  });
});
