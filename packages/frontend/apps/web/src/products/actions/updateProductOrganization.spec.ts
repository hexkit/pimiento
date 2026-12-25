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
import { updateProductOrganization } from './updateProductOrganization.ts';

const SAVED_STATE_FIXTURE: ProductFormState = {
  failureCode: undefined,
  savedCount: 1,
  savedName: 'Wool sweater',
};

describe(updateProductOrganization, () => {
  describe.each<[string, [string, string][], ProductUpdate | undefined]>([
    [
      'fields',
      [
        ['typeId', ''],
        ['shippingProfileId', 'profile-id'],
        ['categoryIds', 'clothing-id'],
        ['tagIds', 'winter-id'],
        ['tagIds', 'wool-id'],
      ],
      {
        categoryIds: ['clothing-id'],
        shippingProfileId: 'profile-id',
        tagIds: ['winter-id', 'wool-id'],
        typeId: null,
      },
    ],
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

          result = await updateProductOrganization(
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
