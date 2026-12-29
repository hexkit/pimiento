import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type ProductCategory } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxClassFixtures } from '../../taxes/fixtures/TaxClassFixtures.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { ProductCategoryTaxClassField } from './ProductCategoryTaxClassField.tsx';

describe(ProductCategoryTaxClassField, () => {
  describe('having no tax classes', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductCategoryTaxClassField
            productCategory={undefined}
            storeId={StoreFixtures.any.id}
            taxClasses={[]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should link to the page that creates them', () => {
        expect(
          screen
            .getByRole('link', { name: 'Create a tax class' })
            .getAttribute('href'),
        ).toBe(`/admin/stores/${StoreFixtures.any.id}/taxes/classes`);
      });

      it('should offer no choice', () => {
        expect(screen.queryByRole('combobox')).toBeNull();
      });
    });
  });

  describe.each<[string, ProductCategory | undefined, string]>([
    ['no category', undefined, ''],
    [
      'a category with a tax class',
      ProductCategoryFixtures.any,
      TaxClassFixtures.any.id,
    ],
    [
      'a category that inherits its tax class',
      ProductCategoryFixtures.withParentCategoryIdAny,
      '',
    ],
    [
      'a category with a tax class that was deleted',
      {
        ...ProductCategoryFixtures.any,
        taxClassId: 'd29a6b82-aeb5-4637-81e2-6d7e8f9a0b12',
      },
      '',
    ],
  ])(
    'having tax classes and %s',
    (
      _: string,
      productCategoryFixture: ProductCategory | undefined,
      expectedTaxClassId: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <ProductCategoryTaxClassField
              productCategory={productCategoryFixture}
              storeId={StoreFixtures.any.id}
              taxClasses={[TaxClassFixtures.any]}
            />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should offer none and every tax class', () => {
          expect(
            screen
              .getAllByRole('option')
              .map((option: HTMLElement): string | null => option.textContent),
          ).toStrictEqual(['None', TaxClassFixtures.any.name]);
        });

        it('should select the tax class of the category itself', () => {
          expect(
            screen.getByRole<HTMLSelectElement>('combobox', {
              name: 'Tax class',
            }).value,
          ).toBe(expectedTaxClassId);
        });
      });
    },
  );
});
