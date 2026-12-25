import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/createProductOption.ts'), () => ({
  createProductOption: vitest.fn(),
}));
vitest.mock(import('../actions/updateProductOption.ts'), () => ({
  updateProductOption: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.ts';
import { ProductOptionForm } from './ProductOptionForm.tsx';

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

describe(ProductOptionForm, () => {
  describe('having no option', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductOptionForm storeId={ProductOptionFixtures.any.storeId} />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Create option')).toStrictEqual({
          storeId: [ProductOptionFixtures.any.storeId],
          title: [''],
          values: [''],
        });
      });
    });
  });

  describe('having an option', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductOptionForm
            productOption={ProductOptionFixtures.any}
            storeId={ProductOptionFixtures.any.storeId}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Save option')).toStrictEqual({
          productOptionId: [ProductOptionFixtures.any.id],
          storeId: [ProductOptionFixtures.any.storeId],
          title: ['Color'],
          valueIds: [
            'c2906182-aeb5-4637-81e2-6d7e8f900112',
            'd3a17293-bfc6-4748-92f3-7e8f90011223',
          ],
          values: ['Red', 'Blue'],
        });
      });
    });
  });
});
