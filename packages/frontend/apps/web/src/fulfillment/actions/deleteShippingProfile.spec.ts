import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/cache'), () => ({
  revalidatePath: vitest.fn(),
}));
vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../server/shippingProfileHttpApi.ts'), () => ({
  deleteShippingProfile: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.ts';
import { type FulfillmentChangeState } from '../models/FulfillmentChangeState.ts';
import { deleteShippingProfile as deleteShippingProfileInHttpApi } from '../server/shippingProfileHttpApi.ts';
import { deleteShippingProfile } from './deleteShippingProfile.ts';

const PREVIOUS_STATE_FIXTURE: FulfillmentChangeState = {
  failureCode: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.set('storeId', StoreFixtures.any.id);
  formData.set('shippingProfileId', ShippingProfileFixtures.any.id);

  return formData;
}

describe(deleteShippingProfile, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await deleteShippingProfile(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call revalidatePath()', () => {
      expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('should return the failure', () => {
      const expected: FulfillmentChangeState = {
        failureCode: HttpApiResultFixtures.anyFailure.code,
      };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and runWithSessionToken() resolves a success', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (
        deleteShippingProfileInHttpApi as Mock<
          typeof deleteShippingProfileInHttpApi
        >
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await deleteShippingProfile(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteShippingProfile() in the HTTP API with the session token, the store id and the shipping profile id', () => {
      expect(deleteShippingProfileInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        ShippingProfileFixtures.any.id,
      );
    });

    it('should call revalidatePath() for the shipping profile pages', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/shipping-profiles',
        'page',
      );
    });

    it('should return no failure', () => {
      const expected: FulfillmentChangeState = { failureCode: undefined };

      expect(result).toStrictEqual(expected);
    });
  });
});
