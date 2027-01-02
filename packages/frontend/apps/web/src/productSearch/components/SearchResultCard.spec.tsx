import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type ProductSearchResult } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { SearchResultCard } from './SearchResultCard.tsx';

describe(SearchResultCard, () => {
  describe.each<[string, ProductSearchResult, string, string[]]>([
    [
      'a product with a subtitle and a price in the currency',
      SearchFixtures.anyProduct,
      'usd',
      ['Linen shirt', 'For the summer', 'From US$21.50'],
    ],
    [
      'a product with a description and no subtitle',
      { ...SearchFixtures.anyProduct, subtitle: null },
      'eur',
      ['Linen shirt', 'A light shirt', 'From €19.99'],
    ],
    [
      'a product with required fields only',
      SearchFixtures.withRequiredFieldsOnlyProduct,
      'eur',
      ['Gift box', 'Price not set yet'],
    ],
  ])(
    'having %s',
    (
      _: string,
      productFixture: ProductSearchResult,
      currencyCodeFixture: string,
      expectedTexts: string[],
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <SearchResultCard
              currencyCode={currencyCodeFixture}
              product={productFixture}
            />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should render the product', () => {
          const cardText: string = screen.getByRole('article').textContent;

          for (const expectedText of expectedTexts) {
            expect(cardText).toContain(expectedText);
          }
        });
      });
    },
  );

  describe('having a store', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <SearchResultCard
            currencyCode="usd"
            product={SearchFixtures.anyProduct}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should link the title to the page of the product', () => {
        expect(
          screen
            .getByRole('link', { name: SearchFixtures.anyProduct.title })
            .getAttribute('href'),
        ).toBe(
          `/stores/${SearchFixtures.anyProduct.store.id}/products/${SearchFixtures.anyProduct.id}`,
        );
      });

      it('should link to the products of the store in the same currency', () => {
        expect(
          screen
            .getByRole('link', { name: SearchFixtures.anyProduct.store.name })
            .getAttribute('href'),
        ).toBe(
          `/search?store=${SearchFixtures.anyProduct.store.id}&currency=usd`,
        );
      });
    });
  });
});
