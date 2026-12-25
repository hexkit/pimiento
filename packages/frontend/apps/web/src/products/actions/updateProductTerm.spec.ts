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
vitest.mock(import('../server/productTermHttpApi.ts'), () => ({
  updateProductTerm: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ProductTermFixtures } from '../fixtures/ProductTermFixtures.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { updateProductTerm as updateProductTermInHttpApi } from '../server/productTermHttpApi.ts';
import { updateProductTerm } from './updateProductTerm.ts';

const PREVIOUS_STATE_FIXTURE: ProductFormState = {
  failureCode: undefined,
  savedCount: 2,
  savedName: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.append('storeId', ProductTermFixtures.anyType.storeId);
  formData.append('kind', 'type');
  formData.append('productTermId', ProductTermFixtures.anyType.id);
  formData.append('value', ProductTermFixtures.anyType.value);

  return formData;
}

describe(updateProductTerm, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await updateProductTerm(PREVIOUS_STATE_FIXTURE, buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call revalidatePath()', () => {
      expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual({
        failureCode: HttpApiResultFixtures.anyFailure.code,
        savedCount: 2,
        savedName: undefined,
      });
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
        updateProductTermInHttpApi as Mock<typeof updateProductTermInHttpApi>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ProductTermFixtures.anyType,
      });

      result = await updateProductTerm(PREVIOUS_STATE_FIXTURE, buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call the HTTP API with the session token and the fields', () => {
      expect(updateProductTermInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ProductTermFixtures.anyType.storeId,
        'type',
        ProductTermFixtures.anyType.id,
        { value: ProductTermFixtures.anyType.value },
      );
    });

    it('should call revalidatePath() for the page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/products/types',
        'page',
      );
    });

    it('should return the new state', () => {
      expect(result).toStrictEqual({
        failureCode: undefined,
        savedCount: 3,
        savedName: ProductTermFixtures.anyType.value,
      });
    });
  });
});
