import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/createTaxRequirement.ts'), () => ({
  createTaxRequirement: vitest.fn(),
}));
vitest.mock(import('../actions/updateTaxRequirement.ts'), () => ({
  updateTaxRequirement: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { TaxRequirementFixtures } from '../fixtures/TaxRequirementFixtures.ts';
import { TaxRequirementOverview } from './TaxRequirementOverview.tsx';

describe(TaxRequirementOverview, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <TaxRequirementOverview taxRequirement={TaxRequirementFixtures.any} />,
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should render its name and its form', () => {
      expect(
        screen.getByRole('heading', { name: TaxRequirementFixtures.any.name }),
      ).toBeDefined();
      expect(
        screen.getByRole('button', { name: 'Save tax requirement' }),
      ).toBeDefined();
    });
  });
});
