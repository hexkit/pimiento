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
  deleteProductTerm: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ProductTermFixtures } from '../fixtures/ProductTermFixtures.ts';
import { deleteProductTerm as deleteProductTermInHttpApi } from '../server/productTermHttpApi.ts';
import { deleteProductTerm } from './deleteProductTerm.ts';

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.append('storeId', ProductTermFixtures.anyType.storeId);
  formData.append('kind', 'type');
  formData.append('productTermId', ProductTermFixtures.anyType.id);

  return formData;
}

describe(deleteProductTerm, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await deleteProductTerm(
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
        deleteProductTermInHttpApi as Mock<typeof deleteProductTermInHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await deleteProductTerm(
        { failureCode: undefined },
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call the HTTP API with the session token and the fields', () => {
      expect(deleteProductTermInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ProductTermFixtures.anyType.storeId,
        'type',
        ProductTermFixtures.anyType.id,
      );
    });

    it('should call revalidatePath() for the page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/products/types',
        'page',
      );
    });

    it('should return the new state', () => {
      expect(result).toStrictEqual({ failureCode: undefined });
    });
  });
});
