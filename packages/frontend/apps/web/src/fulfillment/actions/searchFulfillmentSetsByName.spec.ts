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
vitest.mock(import('../server/fulfillmentSetHttpApi.ts'), () => ({
  searchFulfillmentSets: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { searchFulfillmentSets } from '../server/fulfillmentSetHttpApi.ts';
import { searchFulfillmentSetsByName } from './searchFulfillmentSetsByName.ts';

describe(searchFulfillmentSetsByName, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await searchFulfillmentSetsByName(StoreFixtures.any.id, 'Home');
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
      (
        searchFulfillmentSets as Mock<typeof searchFulfillmentSets>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: FulfillmentSetFixtures.anyPage,
      });

      result = await searchFulfillmentSetsByName(StoreFixtures.any.id, 'Home');
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchFulfillmentSets() with the first 5 matches of the store', () => {
      expect(searchFulfillmentSets).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        { nameLike: 'Home', page: 1, pageSize: 5 },
      );
    });

    it('should return the fulfillment sets', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: FulfillmentSetFixtures.anyPage.items,
      });
    });
  });
});
