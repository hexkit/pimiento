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
vitest.mock(import('../server/storeHttpApi.ts'), () => ({
  removeStoreManager: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { type StoreChangeState } from '../models/StoreChangeState.ts';
import { removeStoreManager as removeStoreManagerInHttpApi } from '../server/storeHttpApi.ts';
import { removeStoreManager } from './removeStoreManager.ts';

const PREVIOUS_STATE_FIXTURE: StoreChangeState = { failureCode: undefined };

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.set('storeId', StoreFixtures.any.id);
  formData.set('userId', UserFixtures.any.id);

  return formData;
}

describe(removeStoreManager, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await removeStoreManager(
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
      const expected: StoreChangeState = {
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
        removeStoreManagerInHttpApi as Mock<typeof removeStoreManagerInHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await removeStoreManager(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call removeStoreManager() in the HTTP API with the session token, the store id and the user id', () => {
      expect(removeStoreManagerInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        UserFixtures.any.id,
      );
    });

    it('should call revalidatePath() for the store pages', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]',
        'page',
      );
    });

    it('should return no failure', () => {
      const expected: StoreChangeState = { failureCode: undefined };

      expect(result).toStrictEqual(expected);
    });
  });
});
