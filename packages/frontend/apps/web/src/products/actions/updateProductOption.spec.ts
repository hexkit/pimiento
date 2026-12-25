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
  updateProductOption: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { updateProductOption as updateProductOptionInHttpApi } from '../server/productOptionHttpApi.ts';
import { updateProductOption } from './updateProductOption.ts';

const PREVIOUS_STATE_FIXTURE: ProductFormState = {
  failureCode: undefined,
  savedCount: 2,
  savedName: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.append('storeId', ProductOptionFixtures.any.storeId);
  formData.append('productOptionId', ProductOptionFixtures.any.id);
  formData.append('title', 'Color');
  formData.append('valueIds', 'red-id');
  formData.append('values', 'Red');

  return formData;
}

describe(updateProductOption, () => {
  describe('having no values', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        const formData: FormData = buildFormData();

        formData.delete('values');

        result = await updateProductOption(PREVIOUS_STATE_FIXTURE, formData);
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

      result = await updateProductOption(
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
        updateProductOptionInHttpApi as Mock<
          typeof updateProductOptionInHttpApi
        >
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ProductOptionFixtures.any,
      });

      result = await updateProductOption(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call the HTTP API with the session token and the fields', () => {
      expect(updateProductOptionInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ProductOptionFixtures.any.storeId,
        ProductOptionFixtures.any.id,
        { title: 'Color', values: [{ id: 'red-id', value: 'Red' }] },
      );
    });

    it('should call revalidatePath() for the page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/products/options',
        'page',
      );
    });

    it('should return the new state', () => {
      expect(result).toStrictEqual({
        failureCode: undefined,
        savedCount: 3,
        savedName: ProductOptionFixtures.any.title,
      });
    });
  });
});
