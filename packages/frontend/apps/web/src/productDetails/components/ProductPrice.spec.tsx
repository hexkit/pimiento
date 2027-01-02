import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type PublishedProductVariant } from '@pimiento/backend-http';
import { cleanup, render, type RenderResult } from '@testing-library/react';

import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.ts';
import { ProductPrice } from './ProductPrice.tsx';

describe(ProductPrice, () => {
  describe.each<
    [string, PublishedProductVariant | undefined, string, string, string]
  >([
    [
      'a chosen variant',
      PublishedProductFixtures.redMediumVariant,
      'eur',
      'Portugal',
      '€19.99',
    ],
    ['no chosen variant', undefined, 'eur', 'Portugal', 'From €15.00'],
    [
      'a chosen variant without a price in the currency, and another with one',
      PublishedProductFixtures.blueLargeVariant,
      'usd',
      'Ecuador',
      'Not sold in Ecuador',
    ],
    [
      'no variant with a price in the currency',
      undefined,
      'gbp',
      'Jersey',
      'Not sold in Jersey',
    ],
  ])(
    'having %s',
    (
      _: string,
      chosenVariantFixture: PublishedProductVariant | undefined,
      currencyCodeFixture: string,
      nameFixture: string,
      expectedText: string,
    ) => {
      describe('when called', () => {
        let result: RenderResult;

        beforeAll(() => {
          result = render(
            <ProductPrice
              chosenVariant={chosenVariantFixture}
              deliveryCountry={{
                code: 'PT',
                currencyCode: currencyCodeFixture,
                name: nameFixture,
              }}
              variants={PublishedProductFixtures.anyVariants}
            />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should render the price in the currency, or that there is none', () => {
          expect(result.container.textContent).toBe(expectedText);
        });
      });
    },
  );
});
