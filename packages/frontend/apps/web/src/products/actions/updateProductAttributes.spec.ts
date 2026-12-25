import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../server/saveProductUpdate.ts'), () => ({
  saveProductUpdate: vitest.fn(),
}));

import { type ProductUpdate } from '@pimiento/backend-http';

import { initialProductFormState } from '../data/initialProductFormState.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { saveProductUpdate } from '../server/saveProductUpdate.ts';
import { updateProductAttributes } from './updateProductAttributes.ts';

const SAVED_STATE_FIXTURE: ProductFormState = {
  failureCode: undefined,
  savedCount: 1,
  savedName: 'Wool sweater',
};

describe(updateProductAttributes, () => {
  describe.each<[string, [string, string][], ProductUpdate | undefined]>([
    [
      'fields',
      [['weight', '0.4']],
      {
        height: null,
        hsCode: null,
        length: null,
        material: null,
        midCode: null,
        originCountry: null,
        weight: 0.4,
        width: null,
      },
    ],
    ['an invalid measure', [['weight', '-1']], undefined],
  ])(
    'having %s',
    (
      _: string,
      fieldsFixture: [string, string][],
      expectedUpdate: ProductUpdate | undefined,
    ) => {
      describe('when called', () => {
        let formDataFixture: FormData;
        let result: unknown;

        beforeAll(async () => {
          formDataFixture = new FormData();

          for (const [name, value] of fieldsFixture) {
            formDataFixture.append(name, value);
          }

          (
            saveProductUpdate as Mock<typeof saveProductUpdate>
          ).mockResolvedValueOnce(SAVED_STATE_FIXTURE);

          result = await updateProductAttributes(
            initialProductFormState,
            formDataFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call saveProductUpdate() with the update', () => {
          expect(saveProductUpdate).toHaveBeenCalledExactlyOnceWith(
            initialProductFormState,
            formDataFixture,
            expectedUpdate,
          );
        });

        it('should return the new state', () => {
          expect(result).toBe(SAVED_STATE_FIXTURE);
        });
      });
    },
  );
});
