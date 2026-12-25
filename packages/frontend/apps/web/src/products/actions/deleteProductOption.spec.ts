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
vitest.mock(import('../server/productOptionHttpApi.ts'), () => ({
  deleteProductOption: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.ts';
import { deleteProductOption as deleteProductOptionInHttpApi } from '../server/productOptionHttpApi.ts';
import { deleteProductOption } from './deleteProductOption.ts';

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.append('storeId', ProductOptionFixtures.any.storeId);
  formData.append('productOptionId', ProductOptionFixtures.any.id);

  return formData;
}

describe(deleteProductOption, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await deleteProductOption(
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
        deleteProductOptionInHttpApi as Mock<
          typeof deleteProductOptionInHttpApi
        >
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await deleteProductOption(
        { failureCode: undefined },
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call the HTTP API with the session token and the fields', () => {
      expect(deleteProductOptionInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ProductOptionFixtures.any.storeId,
        ProductOptionFixtures.any.id,
      );
    });

    it('should call revalidatePath() for the page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/products/options',
        'page',
      );
    });

    it('should return the new state', () => {
      expect(result).toStrictEqual({ failureCode: undefined });
    });
  });
});
