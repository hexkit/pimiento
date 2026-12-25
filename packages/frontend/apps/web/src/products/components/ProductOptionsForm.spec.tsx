import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/updateProductOptions.ts'), () => ({
  updateProductOptions: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.ts';
import { ProductOptionsForm } from './ProductOptionsForm.tsx';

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

describe(ProductOptionsForm, () => {
  describe('having a product with an option', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductOptionsForm
            product={ProductFixtures.any}
            productOptions={[ProductOptionFixtures.any]}
            sharedOptions={[ProductOptionFixtures.any]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Save options')).toStrictEqual({
          optionKeys: ['0'],
          'options.0.optionId': [ProductOptionFixtures.any.id],
          'options.0.valueIds': ProductFixtures.any.options[0]?.valueIds,
          productId: [ProductFixtures.any.id],
          storeId: [ProductFixtures.any.storeId],
        });
      });
    });
  });
});
