import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type ProductStatus } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { ProductStatusFilter } from './ProductStatusFilter.tsx';

describe(ProductStatusFilter, () => {
  describe.each<[string, ProductStatus | undefined, string]>([
    ['no status', undefined, 'All'],
    ['a status', 'draft', 'Draft'],
  ])(
    'having %s',
    (
      _: string,
      statusFixture: ProductStatus | undefined,
      expectedLabel: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <ProductStatusFilter path="/products" status={statusFixture} />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should link every status', () => {
          expect(
            screen
              .getAllByRole('link')
              .map((link: HTMLElement): string | null =>
                link.getAttribute('href'),
              ),
          ).toStrictEqual([
            '/products',
            '/products?status=draft',
            '/products?status=proposed',
            '/products?status=published',
            '/products?status=rejected',
          ]);
        });

        it('should mark only the current one', () => {
          expect(
            screen
              .getAllByRole('link')
              .filter((link: HTMLElement): boolean =>
                link.hasAttribute('aria-current'),
              )
              .map((link: HTMLElement): string | null => link.textContent),
          ).toStrictEqual([expectedLabel]);
        });
      });
    },
  );
});
