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

import { initialItemFormState } from '../../common/data/initialItemFormState.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { type ProductRelationKind } from '../models/ProductRelation.ts';
import { saveProductUpdate } from '../server/saveProductUpdate.ts';
import { removeProductRelation } from './removeProductRelation.ts';

const SAVED_STATE_FIXTURE: ProductFormState = {
  failureCode: undefined,
  savedCount: 1,
  savedName: 'Wool sweater',
};

describe(removeProductRelation, () => {
  describe.each<[ProductRelationKind, ProductUpdate]>([
    ['category', { categoryIdsToRemove: ['relation-id'] }],
    ['tag', { tagIdsToRemove: ['relation-id'] }],
  ])(
    'having a %s',
    (kindFixture: ProductRelationKind, expectedUpdate: ProductUpdate) => {
      describe('when called', () => {
        let formDataFixture: FormData;
        let result: unknown;

        beforeAll(async () => {
          formDataFixture = new FormData();
          formDataFixture.append('kind', kindFixture);
          formDataFixture.append('relationId', 'relation-id');

          (
            saveProductUpdate as Mock<typeof saveProductUpdate>
          ).mockResolvedValueOnce(SAVED_STATE_FIXTURE);

          result = await removeProductRelation(
            initialItemFormState,
            formDataFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should remove only it', () => {
          expect(saveProductUpdate).toHaveBeenCalledExactlyOnceWith(
            initialItemFormState,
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
