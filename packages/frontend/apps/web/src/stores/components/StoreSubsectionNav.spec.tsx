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

import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { type StoreSubsection } from '../models/StoreSubsection.ts';
import { StoreSubsectionNav } from './StoreSubsectionNav.tsx';

const PRODUCTS_PATH: string = `/admin/stores/${StoreFixtures.any.id}/products`;
const SUBSECTIONS_FIXTURE: readonly StoreSubsection[] = [
  { label: 'Products', segment: 'products' },
  { label: 'Options', segment: 'products/options' },
];

function readCurrentLinks(): [string | null, string | null][] {
  return screen
    .getAllByRole('link')
    .filter((link: HTMLElement): boolean => link.hasAttribute('aria-current'))
    .map((link: HTMLElement): [string | null, string | null] => [
      link.textContent,
      link.getAttribute('aria-current'),
    ]);
}

describe(StoreSubsectionNav, () => {
  describe.each<[string, string, string, string]>([
    ['the first path', PRODUCTS_PATH, 'Products', 'page'],
    [
      'a path inside the first',
      `${PRODUCTS_PATH}/product-id`,
      'Products',
      'true',
    ],
    ['the second path', `${PRODUCTS_PATH}/options`, 'Options', 'page'],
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

          render(
            <StoreSubsectionNav
              label="Product sections"
              storeId={StoreFixtures.any.id}
              subsections={SUBSECTIONS_FIXTURE}
            />,
          );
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
          ).toStrictEqual([PRODUCTS_PATH, `${PRODUCTS_PATH}/options`]);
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
