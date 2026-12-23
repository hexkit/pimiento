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
vitest.mock(import('../server/fulfillmentSetHttpApi.ts'), () => ({
  createFulfillmentSet: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { type FulfillmentSetCreationState } from '../models/FulfillmentSetCreationState.ts';
import { createFulfillmentSet as createFulfillmentSetInHttpApi } from '../server/fulfillmentSetHttpApi.ts';
import { createFulfillmentSet } from './createFulfillmentSet.ts';

const PREVIOUS_STATE_FIXTURE: FulfillmentSetCreationState = {
  createdName: undefined,
  failureCode: undefined,
  name: '',
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.set('storeId', StoreFixtures.any.id);
  formData.set('name', FulfillmentSetFixtures.any.name);

  return formData;
}

describe(createFulfillmentSet, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await createFulfillmentSet(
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
      const expected: FulfillmentSetCreationState = {
        createdName: undefined,
        failureCode: HttpApiResultFixtures.anyFailure.code,
        name: FulfillmentSetFixtures.any.name,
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
        createFulfillmentSetInHttpApi as Mock<
          typeof createFulfillmentSetInHttpApi
        >
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: FulfillmentSetFixtures.any,
      });

      result = await createFulfillmentSet(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call createFulfillmentSet() in the HTTP API with the session token, the store id and the name', () => {
      expect(createFulfillmentSetInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        { name: FulfillmentSetFixtures.any.name },
      );
    });

    it('should call revalidatePath() for the fulfillment set pages', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/fulfillment-sets',
        'page',
      );
    });

    it('should return the created name and clear the field', () => {
      const expected: FulfillmentSetCreationState = {
        createdName: FulfillmentSetFixtures.any.name,
        failureCode: undefined,
        name: '',
      };

      expect(result).toStrictEqual(expected);
    });
  });
});
