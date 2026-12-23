import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type ShippingProfile } from '@pimiento/backend-http';

vitest.mock(import('./shippingProfileHttpApi.ts'), () => ({
  searchShippingProfiles: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.ts';
import { findShippingProfile } from './findShippingProfile.ts';
import { searchShippingProfiles } from './shippingProfileHttpApi.ts';

describe(findShippingProfile, () => {
  describe('when called', () => {
    beforeAll(async () => {
      (
        searchShippingProfiles as Mock<typeof searchShippingProfiles>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ShippingProfileFixtures.anyPage,
      });

      await findShippingProfile(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        ShippingProfileFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchShippingProfiles() with the id and a single item page', () => {
      expect(searchShippingProfiles).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        { ids: [ShippingProfileFixtures.any.id], page: 1, pageSize: 1 },
      );
    });
  });

  describe('when called, and searchShippingProfiles() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchShippingProfiles as Mock<typeof searchShippingProfiles>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await findShippingProfile(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        ShippingProfileFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });

  describe('when called, and searchShippingProfiles() resolves an empty page', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchShippingProfiles as Mock<typeof searchShippingProfiles>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: { ...ShippingProfileFixtures.anyPage, items: [] },
      });

      result = await findShippingProfile(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        ShippingProfileFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return a "shipping-profile-not-found" failure', () => {
      const expected: HttpApiResult<ShippingProfile> = {
        code: 'shipping-profile-not-found',
        isSuccess: false,
      };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and searchShippingProfiles() resolves a page with the shipping profile', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchShippingProfiles as Mock<typeof searchShippingProfiles>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ShippingProfileFixtures.anyPage,
      });

      result = await findShippingProfile(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        ShippingProfileFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the shipping profile', () => {
      const expected: HttpApiResult<ShippingProfile> = {
        isSuccess: true,
        value: ShippingProfileFixtures.any,
      };

      expect(result).toStrictEqual(expected);
    });
  });
});
