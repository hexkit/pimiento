import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/createProductVariant.ts'), () => ({
  createProductVariant: vitest.fn(),
}));
vitest.mock(import('../actions/updateProductVariant.ts'), () => ({
  updateProductVariant: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.ts';
import { ProductVariantFixtures } from '../fixtures/ProductVariantFixtures.ts';
import { ProductVariantForm } from './ProductVariantForm.tsx';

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

describe(ProductVariantForm, () => {
  describe('having no variant', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductVariantForm
            currencies={CurrencyFixtures.anyList.currencies}
            product={ProductFixtures.any}
            productOptions={[ProductOptionFixtures.any]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Create variant')).toStrictEqual({
          barcode: [''],
          ean: [''],
          height: [''],
          hsCode: [''],
          length: [''],
          material: [''],
          midCode: [''],
          optionValueIds: [''],
          productId: [ProductFixtures.any.id],
          rank: ['0'],
          sku: [''],
          storeId: [ProductFixtures.any.storeId],
          thumbnail: [''],
          title: [''],
          upc: [''],
          weight: [''],
          width: [''],
        });
      });
    });
  });

  describe('having a variant', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductVariantForm
            currencies={CurrencyFixtures.anyList.currencies}
            product={ProductFixtures.any}
            productOptions={[ProductOptionFixtures.any]}
            variant={ProductVariantFixtures.any}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Save variant')).toStrictEqual({
          barcode: ['8412345678905'],
          ean: ['8412345678905'],
          height: [''],
          hsCode: [''],
          imageIds: ProductVariantFixtures.any.imageIds,
          length: [''],
          material: [''],
          midCode: [''],
          optionValueIds: ProductVariantFixtures.any.optionValueIds,
          priceAmount: ['49.99'],
          priceCurrencyCode: ['eur'],
          productId: [ProductFixtures.any.id],
          productVariantId: [ProductVariantFixtures.any.id],
          rank: ['1'],
          sku: ['SWEATER-RED'],
          storeId: [ProductFixtures.any.storeId],
          thumbnail: [''],
          title: ['Red sweater'],
          upc: [''],
          weight: ['0.5'],
          width: [''],
        });
      });
    });
  });

  describe('having an option of which the product offers one value', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductVariantForm
            currencies={[]}
            product={ProductFixtures.any}
            productOptions={[ProductOptionFixtures.any]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask to choose among the offered values only', () => {
        const select: HTMLSelectElement =
          screen.getByLabelText<HTMLSelectElement>('Color');

        expect(select.required).toBe(true);
        expect(
          [...select.options].map(
            (option: HTMLOptionElement): string => option.text,
          ),
        ).toStrictEqual(['Choose a value', 'Red']);
      });
    });
  });
});
