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
  updateProductCategory: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { updateProductCategory as updateProductCategoryInHttpApi } from '../server/productCategoryHttpApi.ts';
import { updateProductCategory } from './updateProductCategory.ts';

const PREVIOUS_STATE_FIXTURE: ProductFormState = {
  failureCode: undefined,
  savedCount: 2,
  savedName: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.append('storeId', ProductCategoryFixtures.any.storeId);
  formData.append('productCategoryId', ProductCategoryFixtures.any.id);
  formData.append('name', 'Clothing');
  formData.append('rank', '1');
  formData.append('isActive', 'true');

  return formData;
}

describe(updateProductCategory, () => {
  describe('having an invalid rank', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        const formData: FormData = buildFormData();

        formData.set('rank', '-1');

        result = await updateProductCategory(PREVIOUS_STATE_FIXTURE, formData);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call runWithSessionToken()', () => {
        expect(runWithSessionToken).not.toHaveBeenCalled();
      });

      it('should return an "invalid-request" failure', () => {
        expect(result).toStrictEqual({
          failureCode: 'invalid-request',
          savedCount: 2,
          savedName: undefined,
        });
      });
    });
  });

  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await updateProductCategory(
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
        updateProductCategoryInHttpApi as Mock<
          typeof updateProductCategoryInHttpApi
        >
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ProductCategoryFixtures.any,
      });

      result = await updateProductCategory(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call the HTTP API with the session token and the fields', () => {
      expect(updateProductCategoryInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ProductCategoryFixtures.any.storeId,
        ProductCategoryFixtures.any.id,
        {
          description: '',
          isActive: true,
          isInternal: false,
          name: 'Clothing',
          parentCategoryId: null,
          rank: 1,
          taxClassId: null,
        },
      );
    });

    it('should call revalidatePath() for the page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/products/categories',
        'page',
      );
    });

    it('should return the new state', () => {
      expect(result).toStrictEqual({
        failureCode: undefined,
        savedCount: 3,
        savedName: ProductCategoryFixtures.any.name,
      });
    });
  });
});
