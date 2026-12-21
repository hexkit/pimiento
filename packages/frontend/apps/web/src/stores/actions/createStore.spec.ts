import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  redirect: vitest.fn<() => never>(),
}));
vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../server/storeHttpApi.ts'), () => ({
  createStore: vitest.fn(),
}));

import { redirect } from 'next/navigation';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { type StoreCreationState } from '../models/StoreCreationState.ts';
import { createStore as createStoreInHttpApi } from '../server/storeHttpApi.ts';
import { createStore } from './createStore.ts';

const PREVIOUS_STATE_FIXTURE: StoreCreationState = {
  failureCode: undefined,
  name: '',
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.set('name', StoreFixtures.any.name);

  return formData;
}

describe(createStore, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withCodeForbidden);

      result = await createStore(PREVIOUS_STATE_FIXTURE, buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call redirect()', () => {
      expect(redirect).not.toHaveBeenCalled();
    });

    it('should return the failure and keep the name', () => {
      const expected: StoreCreationState = {
        failureCode: 'forbidden',
        name: StoreFixtures.any.name,
      };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and runWithSessionToken() resolves the store', () => {
    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (
        createStoreInHttpApi as Mock<typeof createStoreInHttpApi>
      ).mockResolvedValueOnce({ isSuccess: true, value: StoreFixtures.any });

      await createStore(PREVIOUS_STATE_FIXTURE, buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call createStore() in the HTTP API with the session token and the name', () => {
      expect(createStoreInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        { name: StoreFixtures.any.name },
      );
    });

    it('should call redirect() to the store page', () => {
      expect(redirect).toHaveBeenCalledExactlyOnceWith(
        `/admin/stores/${StoreFixtures.any.id}`,
      );
    });
  });
});
