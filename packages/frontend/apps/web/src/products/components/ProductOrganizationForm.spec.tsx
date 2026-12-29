import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/updateProductOrganization.ts'), () => ({
  updateProductOrganization: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { ShippingProfileFixtures } from '../../fulfillment/fixtures/ShippingProfileFixtures.ts';
import { TaxClassFixtures } from '../../taxes/fixtures/TaxClassFixtures.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductTermFixtures } from '../fixtures/ProductTermFixtures.ts';
import { ProductOrganizationForm } from './ProductOrganizationForm.tsx';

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

describe(ProductOrganizationForm, () => {
  describe('having a product with every field', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductOrganizationForm
            categories={[
              ProductCategoryFixtures.any,
              ProductCategoryFixtures.withParentCategoryIdAny,
            ]}
            product={ProductFixtures.any}
            shippingProfiles={[ShippingProfileFixtures.any]}
            tags={[ProductTermFixtures.anyTag]}
            taxClass={TaxClassFixtures.any}
            types={[ProductTermFixtures.anyType]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Save organization')).toStrictEqual({
          categoryIds: [ProductCategoryFixtures.any.id],
          productId: [ProductFixtures.any.id],
          shippingProfileId: [ShippingProfileFixtures.any.id],
          storeId: [ProductFixtures.any.storeId],
          tagIds: [ProductTermFixtures.anyTag.id],
          typeId: [ProductTermFixtures.anyType.id],
        });
      });

      it('should show the tax class of the product', () => {
        expect(screen.getByText('Books, from Clothing')).toBeDefined();
      });
    });
  });

  describe('having a product without optional fields', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductOrganizationForm
            categories={[ProductCategoryFixtures.any]}
            product={ProductFixtures.withNoOptionalFields}
            shippingProfiles={[ShippingProfileFixtures.any]}
            tags={[]}
            taxClass={undefined}
            types={[ProductTermFixtures.anyType]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to submit the current fields', () => {
        expect(readFields('Save organization')).toStrictEqual({
          productId: [ProductFixtures.any.id],
          shippingProfileId: [''],
          storeId: [ProductFixtures.any.storeId],
          typeId: [''],
        });
      });
    });
  });
});
