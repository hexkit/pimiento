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
  updateProductVariant: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ProductVariantFixtures } from '../fixtures/ProductVariantFixtures.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { updateProductVariant as updateProductVariantInHttpApi } from '../server/productVariantHttpApi.ts';
import { updateProductVariant } from './updateProductVariant.ts';

const PREVIOUS_STATE_FIXTURE: ProductFormState = {
  failureCode: undefined,
  savedCount: 2,
  savedName: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.append('storeId', ProductVariantFixtures.any.storeId);
  formData.append('productId', ProductVariantFixtures.any.productId);
  formData.append('productVariantId', ProductVariantFixtures.any.id);
  formData.append('title', ProductVariantFixtures.any.title);
  formData.append('sku', 'RED');
  formData.append('optionValueIds', 'red-id');
  formData.append('rank', '1');

  return formData;
}

describe(updateProductVariant, () => {
  describe('having an invalid rank', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        const formData: FormData = buildFormData();

        formData.set('rank', '-1');

        result = await updateProductVariant(PREVIOUS_STATE_FIXTURE, formData);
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

      result = await updateProductVariant(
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
        updateProductVariantInHttpApi as Mock<
          typeof updateProductVariantInHttpApi
        >
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ProductVariantFixtures.any,
      });

      result = await updateProductVariant(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call the HTTP API with the session token and the fields', () => {
      expect(updateProductVariantInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ProductVariantFixtures.any.storeId,
        ProductVariantFixtures.any.productId,
        ProductVariantFixtures.any.id,
        {
          barcode: null,
          ean: null,
          height: null,
          hsCode: null,
          imageIds: [],
          length: null,
          material: null,
          midCode: null,
          optionValueIds: ['red-id'],
          originCountry: null,
          priceSet: { prices: [] },
          rank: 1,
          sku: 'RED',
          thumbnail: null,
          title: ProductVariantFixtures.any.title,
          upc: null,
          weight: null,
          width: null,
        },
      );
    });

    it('should call revalidatePath() for the page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/products/[productId]',
        'page',
      );
    });

    it('should return the new state', () => {
      expect(result).toStrictEqual({
        failureCode: undefined,
        savedCount: 3,
        savedName: ProductVariantFixtures.any.title,
      });
    });
  });
});
