import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/deleteTaxItem.ts'), () => ({
  deleteTaxItem: vitest.fn(),
}));
vitest.mock(import('../actions/createTax.ts'), () => ({
  createTax: vitest.fn(),
}));
vitest.mock(import('./TaxItemNameSearch.tsx'), () => ({
  TaxItemNameSearch: vitest.fn<() => React.JSX.Element>(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxFixtures } from '../fixtures/TaxFixtures.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { TaxDirectory } from './TaxDirectory.tsx';

describe(TaxDirectory, () => {
  describe('having no taxes and no tax zones', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <TaxDirectory
            storeId={StoreFixtures.any.id}
            taxPage={{ items: [], page: 1, pageSize: 20 }}
            taxZones={[]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should say what to create, in order', () => {
        expect(
          screen
            .getAllByRole('listitem')
            .map(({ textContent }: HTMLElement): string => textContent),
        ).toStrictEqual([
          'Create a tax zone, the places where the tax applies.',
          'Create a tax in that tax zone, such as Spanish VAT.',
          'Open the tax and add its tax rules, such as 21%.',
        ]);
      });

      it('should link the tax zones instead of offering the creation form', () => {
        expect(
          screen
            .getAllByRole('link', { name: 'Create a tax zone' })
            .map((link: HTMLElement): string | null =>
              link.getAttribute('href'),
            ),
        ).toStrictEqual([
          `/admin/stores/${StoreFixtures.any.id}/taxes/zones`,
          `/admin/stores/${StoreFixtures.any.id}/taxes/zones`,
        ]);
        expect(screen.queryByRole('button', { name: 'Create tax' })).toBeNull();
      });
    });
  });

  describe('having taxes and tax zones', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <TaxDirectory
            storeId={StoreFixtures.any.id}
            taxPage={TaxFixtures.anyPage}
            taxZones={[TaxZoneFixtures.any]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should list the taxes and offer the creation form', () => {
        expect(
          screen.getByRole('link', { name: TaxFixtures.any.name }),
        ).toBeDefined();
        expect(
          screen.getByRole('button', { name: 'Create tax' }),
        ).toBeDefined();
      });
    });
  });
});
