import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  usePathname: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { usePathname } from 'next/navigation';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { ProductSectionNav } from './ProductSectionNav.tsx';

const PRODUCTS_PATH: string = `/admin/stores/${StoreFixtures.any.id}/products`;

function readCurrentLinks(): [string | null, string | null][] {
  return screen
    .getAllByRole('link')
    .filter((link: HTMLElement): boolean => link.hasAttribute('aria-current'))
    .map((link: HTMLElement): [string | null, string | null] => [
      link.textContent,
      link.getAttribute('aria-current'),
    ]);
}

describe(ProductSectionNav, () => {
  describe.each<[string, string, string, string]>([
    ['the products path', PRODUCTS_PATH, 'Products', 'page'],
    ['a product path', `${PRODUCTS_PATH}/product-id`, 'Products', 'true'],
    ['the options path', `${PRODUCTS_PATH}/options`, 'Options', 'page'],
    [
      'the categories path',
      `${PRODUCTS_PATH}/categories`,
      'Categories',
      'page',
    ],
    ['the tags path', `${PRODUCTS_PATH}/tags`, 'Tags', 'page'],
    ['the types path', `${PRODUCTS_PATH}/types`, 'Types', 'page'],
  ])(
    'having %s',
    (
      _: string,
      pathnameFixture: string,
      expectedLabel: string,
      expectedCurrent: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          (usePathname as Mock<typeof usePathname>).mockReturnValue(
            pathnameFixture,
          );

          render(<ProductSectionNav storeId={StoreFixtures.any.id} />);
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should link every section', () => {
          expect(
            screen
              .getAllByRole('link')
              .map((link: HTMLElement): string | null =>
                link.getAttribute('href'),
              ),
          ).toStrictEqual([
            PRODUCTS_PATH,
            `${PRODUCTS_PATH}/options`,
            `${PRODUCTS_PATH}/categories`,
            `${PRODUCTS_PATH}/tags`,
            `${PRODUCTS_PATH}/types`,
          ]);
        });

        it('should mark only the current section', () => {
          expect(readCurrentLinks()).toStrictEqual([
            [expectedLabel, expectedCurrent],
          ]);
        });
      });
    },
  );
});
