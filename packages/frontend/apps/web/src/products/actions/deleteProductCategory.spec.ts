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
vitest.mock(import('../server/productCategoryHttpApi.ts'), () => ({
  deleteProductCategory: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { deleteProductCategory as deleteProductCategoryInHttpApi } from '../server/productCategoryHttpApi.ts';
import { deleteProductCategory } from './deleteProductCategory.ts';

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.append('storeId', ProductCategoryFixtures.any.storeId);
  formData.append('productCategoryId', ProductCategoryFixtures.any.id);

  return formData;
}

describe(deleteProductCategory, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await deleteProductCategory(
        { failureCode: undefined },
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
      expect(result).toStrictEqual({
        failureCode: HttpApiResultFixtures.anyFailure.code,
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
        deleteProductCategoryInHttpApi as Mock<
          typeof deleteProductCategoryInHttpApi
        >
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await deleteProductCategory(
        { failureCode: undefined },
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call the HTTP API with the session token and the fields', () => {
      expect(deleteProductCategoryInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ProductCategoryFixtures.any.storeId,
        ProductCategoryFixtures.any.id,
      );
    });

    it('should call revalidatePath() for the page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/products/categories',
        'page',
      );
    });

    it('should return the new state', () => {
      expect(result).toStrictEqual({ failureCode: undefined });
    });
  });
});
