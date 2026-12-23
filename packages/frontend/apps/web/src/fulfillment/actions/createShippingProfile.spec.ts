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
  createShippingProfile: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.ts';
import { type ShippingProfileCreationState } from '../models/ShippingProfileCreationState.ts';
import { createShippingProfile as createShippingProfileInHttpApi } from '../server/shippingProfileHttpApi.ts';
import { createShippingProfile } from './createShippingProfile.ts';

const PREVIOUS_STATE_FIXTURE: ShippingProfileCreationState = {
  createdName: undefined,
  failureCode: undefined,
  name: '',
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.set('storeId', StoreFixtures.any.id);
  formData.set('name', ShippingProfileFixtures.any.name);

  return formData;
}

describe(createShippingProfile, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await createShippingProfile(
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

    it('should return the failure and keep the name', () => {
      const expected: ShippingProfileCreationState = {
        createdName: undefined,
        failureCode: HttpApiResultFixtures.anyFailure.code,
        name: ShippingProfileFixtures.any.name,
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
        createShippingProfileInHttpApi as Mock<
          typeof createShippingProfileInHttpApi
        >
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ShippingProfileFixtures.any,
      });

      result = await createShippingProfile(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call createShippingProfile() in the HTTP API with the session token, the store id and the name', () => {
      expect(createShippingProfileInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        { name: ShippingProfileFixtures.any.name },
      );
    });

    it('should call revalidatePath() for the shipping profile pages', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/shipping-profiles',
        'page',
      );
    });

    it('should return the created name and clear the field', () => {
      const expected: ShippingProfileCreationState = {
        createdName: ShippingProfileFixtures.any.name,
        failureCode: undefined,
        name: '',
      };

      expect(result).toStrictEqual(expected);
    });
  });
});
