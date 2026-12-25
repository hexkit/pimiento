import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/updateProductDetails.ts'), () => ({
  updateProductDetails: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductDetailsForm } from './ProductDetailsForm.tsx';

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

describe(ProductDetailsForm, () => {
  describe('having a product with every field', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<ProductDetailsForm product={ProductFixtures.any} />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Save details')).toStrictEqual({
          description: ['Knitted by hand.'],
          handle: ['wool-sweater'],
          productId: [ProductFixtures.any.id],
          status: ['published'],
          storeId: [ProductFixtures.any.storeId],
          subtitle: ['Warm and light'],
          thumbnail: ['https://images.pimiento.test/thumbnail.png'],
          title: ['Wool sweater'],
        });
      });
    });
  });

  describe('having a product without optional fields', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductDetailsForm product={ProductFixtures.withNoOptionalFields} />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Save details')).toStrictEqual({
          description: [''],
          handle: ['wool-sweater'],
          productId: [ProductFixtures.any.id],
          status: ['draft'],
          storeId: [ProductFixtures.any.storeId],
          subtitle: [''],
          thumbnail: [''],
          title: ['Wool sweater'],
        });
      });
    });
  });
});
