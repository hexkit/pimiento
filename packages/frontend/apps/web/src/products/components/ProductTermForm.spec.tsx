import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/createProductTerm.ts'), () => ({
  createProductTerm: vitest.fn(),
}));
vitest.mock(import('../actions/updateProductTerm.ts'), () => ({
  updateProductTerm: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { ProductTermFixtures } from '../fixtures/ProductTermFixtures.ts';
import { ProductTermForm } from './ProductTermForm.tsx';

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

describe(ProductTermForm, () => {
  describe('having no term', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductTermForm
            kind="type"
            storeId={ProductTermFixtures.anyTag.storeId}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Create type')).toStrictEqual({
          kind: ['type'],
          storeId: [ProductTermFixtures.anyTag.storeId],
          value: [''],
        });
      });
    });
  });

  describe('having a term', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductTermForm
            kind="tag"
            productTerm={ProductTermFixtures.anyTag}
            storeId={ProductTermFixtures.anyTag.storeId}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Rename tag')).toStrictEqual({
          kind: ['tag'],
          productTermId: [ProductTermFixtures.anyTag.id],
          storeId: [ProductTermFixtures.anyTag.storeId],
          value: [ProductTermFixtures.anyTag.value],
        });
      });
    });
  });
});
