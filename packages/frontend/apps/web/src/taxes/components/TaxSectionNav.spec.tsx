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
import { TaxSectionNav } from './TaxSectionNav.tsx';

const TAXES_PATH: string = `/admin/stores/${StoreFixtures.any.id}/taxes`;

function readCurrentLinks(): [string | null, string | null][] {
  return screen
    .getAllByRole('link')
    .filter((link: HTMLElement): boolean => link.hasAttribute('aria-current'))
    .map((link: HTMLElement): [string | null, string | null] => [
      link.textContent,
      link.getAttribute('aria-current'),
    ]);
}

describe(TaxSectionNav, () => {
  describe.each<[string, string, string, string]>([
    ['the taxes path', TAXES_PATH, 'Taxes', 'page'],
    ['a tax path', `${TAXES_PATH}/tax-id`, 'Taxes', 'true'],
    ['the zones path', `${TAXES_PATH}/zones`, 'Zones', 'page'],
    ['a zone path', `${TAXES_PATH}/zones/zone-id`, 'Zones', 'true'],
    ['the classes path', `${TAXES_PATH}/classes`, 'Classes', 'page'],
    [
      'the requirements path',
      `${TAXES_PATH}/requirements`,
      'Requirements',
      'page',
    ],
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

          render(<TaxSectionNav storeId={StoreFixtures.any.id} />);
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
            TAXES_PATH,
            `${TAXES_PATH}/zones`,
            `${TAXES_PATH}/classes`,
            `${TAXES_PATH}/requirements`,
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
