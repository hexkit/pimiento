import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/deleteTaxItem.ts'), () => ({
  deleteTaxItem: vitest.fn(),
}));
vitest.mock(import('../actions/createTaxZone.ts'), () => ({
  createTaxZone: vitest.fn(),
}));
vitest.mock(import('../actions/updateTaxZone.ts'), () => ({
  updateTaxZone: vitest.fn(),
}));
vitest.mock(import('./TaxItemNameSearch.tsx'), () => ({
  TaxItemNameSearch: vitest.fn<() => React.JSX.Element>(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { TaxZoneDirectory } from './TaxZoneDirectory.tsx';

describe(TaxZoneDirectory, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <TaxZoneDirectory
          storeId={StoreFixtures.any.id}
          taxZonePage={TaxZoneFixtures.anyPage}
        />,
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should list the items and offer the creation form', () => {
      expect(
        screen.getByRole('link', { name: TaxZoneFixtures.any.name }),
      ).toBeDefined();
      expect(
        screen.getByRole('button', { name: 'Create tax zone' }),
      ).toBeDefined();
    });
  });
});
