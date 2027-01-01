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
import { StoreSectionNav } from './StoreSectionNav.tsx';

const STORE_PATH: string = `/admin/stores/${StoreFixtures.any.id}`;

describe(StoreSectionNav, () => {
  describe.each<[string, string, string]>([
    ['the overview path', STORE_PATH, 'Overview'],
    ['the products path', `${STORE_PATH}/products`, 'Products'],
    [
      'the fulfillment sets path',
      `${STORE_PATH}/fulfillment-sets`,
      'Fulfillment sets',
    ],
    [
      'the stock locations path',
      `${STORE_PATH}/stock-locations`,
      'Stock locations',
    ],
    [
      'the shipping profiles path',
      `${STORE_PATH}/shipping-profiles`,
      'Shipping profiles',
    ],
    ['the price regions path', `${STORE_PATH}/price-regions`, 'Price regions'],
    ['the taxes path', `${STORE_PATH}/taxes`, 'Taxes'],
  ])('having %s', (_: string, pathnameFixture: string, currentLabel) => {
    describe('when called', () => {
      beforeAll(() => {
        (usePathname as Mock<typeof usePathname>).mockReturnValue(
          pathnameFixture,
        );

        render(<StoreSectionNav storeId={StoreFixtures.any.id} />);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should link every store section', () => {
        expect(
          screen.getByRole('link', { name: 'Overview' }).getAttribute('href'),
        ).toBe(STORE_PATH);
        expect(
          screen.getByRole('link', { name: 'Products' }).getAttribute('href'),
        ).toBe(`${STORE_PATH}/products`);
        expect(
          screen
            .getByRole('link', { name: 'Fulfillment sets' })
            .getAttribute('href'),
        ).toBe(`${STORE_PATH}/fulfillment-sets`);
        expect(
          screen
            .getByRole('link', { name: 'Stock locations' })
            .getAttribute('href'),
        ).toBe(`${STORE_PATH}/stock-locations`);
        expect(
          screen
            .getByRole('link', { name: 'Shipping profiles' })
            .getAttribute('href'),
        ).toBe(`${STORE_PATH}/shipping-profiles`);
        expect(
          screen
            .getByRole('link', { name: 'Price regions' })
            .getAttribute('href'),
        ).toBe(`${STORE_PATH}/price-regions`);
        expect(
          screen.getByRole('link', { name: 'Taxes' }).getAttribute('href'),
        ).toBe(`${STORE_PATH}/taxes`);
      });

      it('should mark only the current section', () => {
        expect(
          screen
            .getAllByRole('link')
            .filter(
              (link: HTMLElement): boolean =>
                link.getAttribute('aria-current') === 'page',
            )
            .map((link: HTMLElement): string | null => link.textContent),
        ).toStrictEqual([currentLabel]);
      });
    });
  });

  describe('having a path inside the fulfillment sets section', () => {
    describe('when called', () => {
      beforeAll(() => {
        (usePathname as Mock<typeof usePathname>).mockReturnValue(
          `${STORE_PATH}/fulfillment-sets/5c2f9a1b-3d4e-4f60-8a7b-9c0d1e2f3a4b`,
        );

        render(<StoreSectionNav storeId={StoreFixtures.any.id} />);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should mark the fulfillment sets section as current, but not as the page', () => {
        expect(
          screen
            .getByRole('link', { name: 'Fulfillment sets' })
            .getAttribute('aria-current'),
        ).toBe('true');
      });

      it('should leave the overview section unmarked', () => {
        expect(
          screen
            .getByRole('link', { name: 'Overview' })
            .getAttribute('aria-current'),
        ).toBeNull();
      });
    });
  });
});
