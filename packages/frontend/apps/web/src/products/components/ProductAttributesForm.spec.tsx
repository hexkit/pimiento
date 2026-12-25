import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/updateProductAttributes.ts'), () => ({
  updateProductAttributes: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductAttributesForm } from './ProductAttributesForm.tsx';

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

describe(ProductAttributesForm, () => {
  describe('having a product with every attribute', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<ProductAttributesForm product={ProductFixtures.any} />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Save attributes')).toStrictEqual({
          height: ['2'],
          hsCode: ['611011'],
          length: ['60'],
          material: ['Wool'],
          midCode: ['ESPIM123'],
          originCountry: ['ES'],
          productId: [ProductFixtures.any.id],
          storeId: [ProductFixtures.any.storeId],
          weight: ['0.4'],
          width: ['50'],
        });
      });
    });
  });

  describe('having a product without attributes', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductAttributesForm
            product={ProductFixtures.withNoOptionalFields}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Save attributes')).toStrictEqual({
          height: [''],
          hsCode: [''],
          length: [''],
          material: [''],
          midCode: [''],
          productId: [ProductFixtures.any.id],
          storeId: [ProductFixtures.any.storeId],
          weight: [''],
          width: [''],
        });
      });
    });
  });
});
