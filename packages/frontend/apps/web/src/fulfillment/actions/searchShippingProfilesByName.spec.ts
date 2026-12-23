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
vitest.mock(import('../server/shippingProfileHttpApi.ts'), () => ({
  searchShippingProfiles: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.ts';
import { searchShippingProfiles } from '../server/shippingProfileHttpApi.ts';
import { searchShippingProfilesByName } from './searchShippingProfilesByName.ts';

describe(searchShippingProfilesByName, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await searchShippingProfilesByName(StoreFixtures.any.id, 'Home');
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
        searchShippingProfiles as Mock<typeof searchShippingProfiles>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ShippingProfileFixtures.anyPage,
      });

      result = await searchShippingProfilesByName(StoreFixtures.any.id, 'Home');
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchShippingProfiles() with the first 5 matches of the store', () => {
      expect(searchShippingProfiles).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        { nameLike: 'Home', page: 1, pageSize: 5 },
      );
    });

    it('should return the shipping profiles', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: ShippingProfileFixtures.anyPage.items,
      });
    });
  });
});
