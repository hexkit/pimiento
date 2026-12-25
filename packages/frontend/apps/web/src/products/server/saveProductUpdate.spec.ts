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
vitest.mock(import('./productHttpApi.ts'), () => ({
  updateProduct: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { updateProduct } from './productHttpApi.ts';
import { saveProductUpdate } from './saveProductUpdate.ts';

const PREVIOUS_STATE_FIXTURE: ProductFormState = {
  failureCode: undefined,
  savedCount: 2,
  savedName: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.append('storeId', ProductFixtures.any.storeId);
  formData.append('productId', ProductFixtures.any.id);

  return formData;
}

describe(saveProductUpdate, () => {
  describe('having no update', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await saveProductUpdate(
          PREVIOUS_STATE_FIXTURE,
          buildFormData(),
          undefined,
        );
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

  describe('having an update', () => {
    describe('when called, and runWithSessionToken() resolves a failure', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

        result = await saveProductUpdate(
          PREVIOUS_STATE_FIXTURE,
          buildFormData(),
          { subtitle: null },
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
        (updateProduct as Mock<typeof updateProduct>).mockResolvedValueOnce({
          isSuccess: true,
          value: ProductFixtures.any,
        });

        result = await saveProductUpdate(
          PREVIOUS_STATE_FIXTURE,
          buildFormData(),
          { subtitle: null },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call updateProduct() with the session token and the update', () => {
        expect(updateProduct).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          ProductFixtures.any.storeId,
          ProductFixtures.any.id,
          { subtitle: null },
        );
      });

      it('should call revalidatePath() for the list and the product page', () => {
        expect(revalidatePath).toHaveBeenCalledTimes(2);
        expect(revalidatePath).toHaveBeenNthCalledWith(
          1,
          '/admin/stores/[storeId]/products',
          'page',
        );
        expect(revalidatePath).toHaveBeenNthCalledWith(
          2,
          '/admin/stores/[storeId]/products/[productId]',
          'page',
        );
      });

      it('should return the new state', () => {
        expect(result).toStrictEqual({
          failureCode: undefined,
          savedCount: 3,
          savedName: ProductFixtures.any.title,
        });
      });
    });
  });
});
