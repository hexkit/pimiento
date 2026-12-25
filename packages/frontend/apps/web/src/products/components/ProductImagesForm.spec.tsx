import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/updateProductImages.ts'), () => ({
  updateProductImages: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductImagesForm } from './ProductImagesForm.tsx';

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

describe(ProductImagesForm, () => {
  describe('having images', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<ProductImagesForm product={ProductFixtures.any} />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Save images')).toStrictEqual({
          imageUrls: [
            'https://images.pimiento.test/front.png',
            'https://images.pimiento.test/back.png',
          ],
          productId: [ProductFixtures.any.id],
          storeId: [ProductFixtures.any.storeId],
        });
      });
    });
  });

  describe('having no images', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductImagesForm product={ProductFixtures.withNoOptionalFields} />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Save images')).toStrictEqual({
          productId: [ProductFixtures.any.id],
          storeId: [ProductFixtures.any.storeId],
        });
      });
    });
  });
});
