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
vitest.mock(import('../server/productVariantHttpApi.ts'), () => ({
  deleteProductVariant: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ProductVariantFixtures } from '../fixtures/ProductVariantFixtures.ts';
import { deleteProductVariant as deleteProductVariantInHttpApi } from '../server/productVariantHttpApi.ts';
import { deleteProductVariant } from './deleteProductVariant.ts';

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.append('storeId', ProductVariantFixtures.any.storeId);
  formData.append('productId', ProductVariantFixtures.any.productId);
  formData.append('productVariantId', ProductVariantFixtures.any.id);

  return formData;
}

describe(deleteProductVariant, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await deleteProductVariant(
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
        deleteProductVariantInHttpApi as Mock<
          typeof deleteProductVariantInHttpApi
        >
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await deleteProductVariant(
        { failureCode: undefined },
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call the HTTP API with the session token and the fields', () => {
      expect(deleteProductVariantInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ProductVariantFixtures.any.storeId,
        ProductVariantFixtures.any.productId,
        ProductVariantFixtures.any.id,
      );
    });

    it('should call revalidatePath() for the page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/products/[productId]',
        'page',
      );
    });

    it('should return the new state', () => {
      expect(result).toStrictEqual({ failureCode: undefined });
    });
  });
});
