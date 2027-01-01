import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./StockLocationForm.tsx'), () => ({
  StockLocationForm: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { StockLocationForm } from './StockLocationForm.tsx';
import { StockLocationOverview } from './StockLocationOverview.tsx';

describe(StockLocationOverview, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <StockLocationOverview stockLocation={StockLocationFixtures.any} />,
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should link back to the stock locations of the store', () => {
      expect(
        screen
          .getByRole('link', { name: 'Stock locations' })
          .getAttribute('href'),
      ).toBe(
        `/admin/stores/${StockLocationFixtures.any.storeId}/stock-locations`,
      );
    });

    it('should show the name and the address', () => {
      expect(
        screen.getByRole('heading', { name: StockLocationFixtures.any.name }),
      ).toBeDefined();
      expect(
        screen.getByText(
          'Muelle de Uribitarte 1, 48001 Bilbao, Bizkaia, Spain',
        ),
      ).toBeDefined();
    });

    it('should pass the stock location to the form', () => {
      expect((StockLocationForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
        stockLocation: StockLocationFixtures.any,
        storeId: StockLocationFixtures.any.storeId,
      });
    });
  });
});
