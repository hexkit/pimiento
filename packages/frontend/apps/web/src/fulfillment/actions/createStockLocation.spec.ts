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
vitest.mock(import('../server/stockLocationHttpApi.ts'), () => ({
  createStockLocation: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { type ItemFormState } from '../../common/models/ItemFormState.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { createStockLocation as createStockLocationInHttpApi } from '../server/stockLocationHttpApi.ts';
import { createStockLocation } from './createStockLocation.ts';

const PREVIOUS_STATE_FIXTURE: ItemFormState = {
  failureCode: undefined,
  savedCount: 2,
  savedName: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.set('storeId', StockLocationFixtures.any.storeId);
  formData.set('name', StockLocationFixtures.any.name);
  formData.set('address1', StockLocationFixtures.any.address.address1);
  formData.set('city', 'Bilbao');
  formData.set('countryCode', StockLocationFixtures.any.address.countryCode);
  formData.set('postalCode', '48001');
  formData.set('provinceCode', 'BI');

  return formData;
}

describe(createStockLocation, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await createStockLocation(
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
        createStockLocationInHttpApi as Mock<
          typeof createStockLocationInHttpApi
        >
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: StockLocationFixtures.any,
      });

      result = await createStockLocation(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call createStockLocation() in the HTTP API with the session token and the fields', () => {
      expect(createStockLocationInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StockLocationFixtures.any.storeId,
        {
          address: StockLocationFixtures.any.address,
          name: StockLocationFixtures.any.name,
        },
      );
    });

    it('should call revalidatePath() for the pages that show it', () => {
      expect(
        (revalidatePath as Mock<typeof revalidatePath>).mock.calls,
      ).toStrictEqual([['/admin/stores/[storeId]/stock-locations', 'page']]);
    });

    it('should return the saved name', () => {
      const expected: ItemFormState = {
        failureCode: undefined,
        savedCount: 3,
        savedName: StockLocationFixtures.any.name,
      };

      expect(result).toStrictEqual(expected);
    });
  });
});
