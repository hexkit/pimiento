import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type ProductCategory, type TaxClass } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { TaxClassFixtures } from '../../taxes/fixtures/TaxClassFixtures.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { ProductTaxClass } from './ProductTaxClass.tsx';

describe(ProductTaxClass, () => {
  describe.each<
    [string, TaxClass | undefined, ProductCategory | undefined, string]
  >([
    [
      'a tax class and its category',
      TaxClassFixtures.any,
      ProductCategoryFixtures.withParentCategoryIdAny,
      'Books, from Clothing / Sweaters',
    ],
    ['a tax class and no category', TaxClassFixtures.any, undefined, 'Books'],
    [
      'no tax class',
      undefined,
      ProductCategoryFixtures.any,
      'None. This product gets the general tax rules.',
    ],
  ])(
    'having %s',
    (
      _: string,
      taxClassFixture: TaxClass | undefined,
      categoryFixture: ProductCategory | undefined,
      expectedText: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <ProductTaxClass
              category={categoryFixture}
              taxClass={taxClassFixture}
            />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should show the tax class and where it comes from', () => {
          expect(screen.getByText(expectedText)).toBeDefined();
        });
      });
    },
  );
});
