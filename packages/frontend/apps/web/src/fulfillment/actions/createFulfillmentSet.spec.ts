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

import { type ItemFormState } from '../../common/models/ItemFormState.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { createFulfillmentSet as createFulfillmentSetInHttpApi } from '../server/fulfillmentSetHttpApi.ts';
import { createFulfillmentSet } from './createFulfillmentSet.ts';

const PREVIOUS_STATE_FIXTURE: ItemFormState = {
  failureCode: undefined,
  savedCount: 2,
  savedName: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.set('storeId', FulfillmentSetFixtures.any.storeId);
  formData.set('name', FulfillmentSetFixtures.any.name);
  formData.set('stockLocationId', StockLocationFixtures.any.id);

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

    it('should return the failure', () => {
      const expected: ItemFormState = {
        failureCode: HttpApiResultFixtures.anyFailure.code,
        savedCount: 2,
        savedName: undefined,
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

    it('should call createFulfillmentSet() in the HTTP API with the session token and the fields', () => {
      expect(createFulfillmentSetInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        FulfillmentSetFixtures.any.storeId,
        {
          name: FulfillmentSetFixtures.any.name,
          stockLocationId: StockLocationFixtures.any.id,
        },
      );
    });

    it('should call revalidatePath() for the pages that show it', () => {
      expect(
        (revalidatePath as Mock<typeof revalidatePath>).mock.calls,
      ).toStrictEqual([['/admin/stores/[storeId]/fulfillment-sets', 'page']]);
    });

    it('should return the saved name', () => {
      const expected: ItemFormState = {
        failureCode: undefined,
        savedCount: 3,
        savedName: FulfillmentSetFixtures.any.name,
      };

      expect(result).toStrictEqual(expected);
    });
  });
});
