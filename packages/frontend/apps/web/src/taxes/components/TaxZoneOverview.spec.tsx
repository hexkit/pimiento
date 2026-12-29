import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/createTaxZone.ts'), () => ({
  createTaxZone: vitest.fn(),
}));
vitest.mock(import('../actions/updateTaxZone.ts'), () => ({
  updateTaxZone: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { TaxZoneOverview } from './TaxZoneOverview.tsx';

describe(TaxZoneOverview, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<TaxZoneOverview taxZone={TaxZoneFixtures.any} />);
    });

    afterAll(() => {
      cleanup();
    });

    it('should render its name and its form', () => {
      expect(
        screen.getByRole('heading', { name: TaxZoneFixtures.any.name }),
      ).toBeDefined();
      expect(
        screen.getByRole('button', { name: 'Save tax zone' }),
      ).toBeDefined();
    });
  });
});
