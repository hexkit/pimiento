import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { initialItemFormState } from '../../common/data/initialItemFormState.ts';
import { ProductRelationFixtures } from '../fixtures/ProductRelationFixtures.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { ProductRelationButton } from './ProductRelationButton.tsx';

type RelationAction = (
  previousState: ProductFormState,
  formData: FormData,
) => Promise<ProductFormState>;

async function clickAdd(action: RelationAction): Promise<void> {
  render(
    <ProductRelationButton
      action={action}
      kind="category"
      label="Add"
      productId="product-id"
      relation={ProductRelationFixtures.anyCategory}
      storeId="store-id"
    />,
  );

  await userEvent.click(screen.getByRole('button', { name: 'Add Clothing' }));
}

describe(ProductRelationButton, () => {
  let actionMock: Mock<RelationAction>;

  beforeAll(() => {
    actionMock = vitest.fn<RelationAction>();
  });

  describe('when clicked, and the action resolves a success', () => {
    beforeAll(async () => {
      actionMock.mockResolvedValueOnce(initialItemFormState);

      await clickAdd(actionMock);
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should submit the relation of the product', () => {
      const formData: FormData = actionMock.mock.lastCall?.[1] as FormData;

      expect(Object.fromEntries(formData)).toStrictEqual({
        kind: 'category',
        productId: 'product-id',
        relationId: ProductRelationFixtures.anyCategory.id,
        storeId: 'store-id',
      });
    });

    it('should render no failure', () => {
      expect(screen.queryByRole('alert')).toBeNull();
    });
  });

  describe('when clicked, and the action resolves an invalid request', () => {
    beforeAll(async () => {
      actionMock.mockResolvedValueOnce({
        ...initialItemFormState,
        failureCode: 'invalid-request',
      });

      await clickAdd(actionMock);
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should explain the limit', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'A product can have up to 50 categories.',
      );
    });
  });
});
