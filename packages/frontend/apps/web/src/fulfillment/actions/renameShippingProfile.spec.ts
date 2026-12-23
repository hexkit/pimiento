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
  updateShippingProfile: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.ts';
import { type ShippingProfileRenameState } from '../models/ShippingProfileRenameState.ts';
import { updateShippingProfile } from '../server/shippingProfileHttpApi.ts';
import { renameShippingProfile } from './renameShippingProfile.ts';

const PREVIOUS_STATE_FIXTURE: ShippingProfileRenameState = {
  failureCode: undefined,
  name: ShippingProfileFixtures.any.name,
  renamedName: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.set('storeId', StoreFixtures.any.id);
  formData.set('shippingProfileId', ShippingProfileFixtures.any.id);
  formData.set('name', ShippingProfileFixtures.any.name);

  return formData;
}

describe(renameShippingProfile, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await renameShippingProfile(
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
      const expected: ShippingProfileRenameState = {
        failureCode: HttpApiResultFixtures.anyFailure.code,
        name: ShippingProfileFixtures.any.name,
        renamedName: undefined,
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
        updateShippingProfile as Mock<typeof updateShippingProfile>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ShippingProfileFixtures.any,
      });

      result = await renameShippingProfile(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call updateShippingProfile() with the session token, the identifiers and the name', () => {
      expect(updateShippingProfile).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        ShippingProfileFixtures.any.id,
        { name: ShippingProfileFixtures.any.name },
      );
    });

    it('should call revalidatePath() for the shipping profile pages', () => {
      expect(revalidatePath).toHaveBeenCalledTimes(2);
      expect(revalidatePath).toHaveBeenNthCalledWith(
        1,
        '/admin/stores/[storeId]/shipping-profiles',
        'page',
      );
      expect(revalidatePath).toHaveBeenNthCalledWith(
        2,
        '/admin/stores/[storeId]/shipping-profiles/[shippingProfileId]',
        'page',
      );
    });

    it('should return the renamed name', () => {
      const expected: ShippingProfileRenameState = {
        failureCode: undefined,
        name: ShippingProfileFixtures.any.name,
        renamedName: ShippingProfileFixtures.any.name,
      };

      expect(result).toStrictEqual(expected);
    });
  });
});
