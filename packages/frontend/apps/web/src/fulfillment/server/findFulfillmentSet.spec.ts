import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type FulfillmentSet } from '@pimiento/backend-http';

vitest.mock(import('./fulfillmentSetHttpApi.ts'), () => ({
  searchFulfillmentSets: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { findFulfillmentSet } from './findFulfillmentSet.ts';
import { searchFulfillmentSets } from './fulfillmentSetHttpApi.ts';

describe(findFulfillmentSet, () => {
  describe('when called', () => {
    beforeAll(async () => {
      (
        searchFulfillmentSets as Mock<typeof searchFulfillmentSets>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: FulfillmentSetFixtures.anyPage,
      });

      await findFulfillmentSet(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        FulfillmentSetFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchFulfillmentSets() with the id and a single item page', () => {
      expect(searchFulfillmentSets).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        { ids: [FulfillmentSetFixtures.any.id], page: 1, pageSize: 1 },
      );
    });
  });

  describe('when called, and searchFulfillmentSets() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchFulfillmentSets as Mock<typeof searchFulfillmentSets>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await findFulfillmentSet(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        FulfillmentSetFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });

  describe('when called, and searchFulfillmentSets() resolves an empty page', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchFulfillmentSets as Mock<typeof searchFulfillmentSets>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: { ...FulfillmentSetFixtures.anyPage, items: [] },
      });

      result = await findFulfillmentSet(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        FulfillmentSetFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return a "fulfillment-set-not-found" failure', () => {
      const expected: HttpApiResult<FulfillmentSet> = {
        code: 'fulfillment-set-not-found',
        isSuccess: false,
      };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and searchFulfillmentSets() resolves a page with the fulfillment set', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchFulfillmentSets as Mock<typeof searchFulfillmentSets>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: FulfillmentSetFixtures.anyPage,
      });

      result = await findFulfillmentSet(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        FulfillmentSetFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the fulfillment set', () => {
      const expected: HttpApiResult<FulfillmentSet> = {
        isSuccess: true,
        value: FulfillmentSetFixtures.any,
      };

      expect(result).toStrictEqual(expected);
    });
  });
});
