import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/createProductCategory.ts'), () => ({
  createProductCategory: vitest.fn(),
}));
vitest.mock(import('../actions/updateProductCategory.ts'), () => ({
  updateProductCategory: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { TaxClassFixtures } from '../../taxes/fixtures/TaxClassFixtures.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { ProductCategoryForm } from './ProductCategoryForm.tsx';

function readFields(formLabel: string): Record<string, FormDataEntryValue[]> {
  const form: HTMLFormElement | null = screen
    .getByRole('button', { name: formLabel })
    .closest('form');
  const formData: FormData = new FormData(form ?? undefined);

  return Object.fromEntries(
    [...new Set(formData.keys())].map(
      (name: string): [string, FormDataEntryValue[]] => [
        name,
        formData.getAll(name),
      ],
    ),
  );
}

describe(ProductCategoryForm, () => {
  describe('having no category', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductCategoryForm
            parentChoices={[]}
            storeId={ProductCategoryFixtures.any.storeId}
            taxClasses={[TaxClassFixtures.any]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Create category')).toStrictEqual({
          description: [''],
          handle: [''],
          name: [''],
          parentCategoryId: [''],
          rank: ['0'],
          storeId: [ProductCategoryFixtures.any.storeId],
          taxClassId: [''],
        });
      });
    });
  });

  describe('having a category', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductCategoryForm
            parentChoices={[
              { label: 'Clothing', value: ProductCategoryFixtures.any.id },
            ]}
            productCategory={{
              ...ProductCategoryFixtures.withParentCategoryIdAny,
              taxClassId: TaxClassFixtures.any.id,
            }}
            storeId={ProductCategoryFixtures.withParentCategoryIdAny.storeId}
            taxClasses={[TaxClassFixtures.any]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Save category')).toStrictEqual({
          description: ['Everything to wear.'],
          handle: ['sweaters'],
          isActive: ['true'],
          name: ['Sweaters'],
          parentCategoryId: [ProductCategoryFixtures.any.id],
          productCategoryId: [
            ProductCategoryFixtures.withParentCategoryIdAny.id,
          ],
          rank: ['0'],
          storeId: [ProductCategoryFixtures.withParentCategoryIdAny.storeId],
          taxClassId: [TaxClassFixtures.any.id],
        });
      });
    });
  });
});
