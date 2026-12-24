import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./PriceRegionForm.tsx'), () => ({
  PriceRegionForm: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { PriceRegionCreationPanel } from './PriceRegionCreationPanel.tsx';
import { PriceRegionForm } from './PriceRegionForm.tsx';

describe(PriceRegionCreationPanel, () => {
  describe('having no currencies', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PriceRegionCreationPanel
            currencies={[]}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say what is missing', () => {
        expect(screen.getByRole('status').textContent).toBe(
          'A price region needs a currency, and there are no currencies yet. An admin can add one in Currencies.',
        );
        expect(
          screen.getByRole('link', { name: 'Currencies' }).getAttribute('href'),
        ).toBe('/admin/currencies');
      });

      it('should not render the form', () => {
        expect(PriceRegionForm).not.toHaveBeenCalled();
      });
    });
  });

  describe('having a currency', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PriceRegionCreationPanel
            currencies={[CurrencyFixtures.any]}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render the form', () => {
        expect((PriceRegionForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          currencies: [CurrencyFixtures.any],
          storeId: StoreFixtures.any.id,
        });
      });
    });
  });
});
