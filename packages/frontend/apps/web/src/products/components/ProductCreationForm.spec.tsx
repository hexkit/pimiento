import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/createProduct.ts'), () => ({
  createProduct: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductCreationForm } from './ProductCreationForm.tsx';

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

describe(ProductCreationForm, () => {
  describe('having a store', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<ProductCreationForm storeId={ProductFixtures.any.storeId} />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Create product')).toStrictEqual({
          handle: [''],
          status: ['draft'],
          storeId: [ProductFixtures.any.storeId],
          title: [''],
        });
      });
    });
  });
});
