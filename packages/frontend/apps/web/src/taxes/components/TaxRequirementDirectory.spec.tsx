import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/deleteTaxItem.ts'), () => ({
  deleteTaxItem: vitest.fn(),
}));
vitest.mock(import('../actions/createTaxRequirement.ts'), () => ({
  createTaxRequirement: vitest.fn(),
}));
vitest.mock(import('../actions/updateTaxRequirement.ts'), () => ({
  updateTaxRequirement: vitest.fn(),
}));
vitest.mock(import('./TaxItemNameSearch.tsx'), () => ({
  TaxItemNameSearch: vitest.fn<() => React.JSX.Element>(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxRequirementFixtures } from '../fixtures/TaxRequirementFixtures.ts';
import { TaxRequirementDirectory } from './TaxRequirementDirectory.tsx';

describe(TaxRequirementDirectory, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <TaxRequirementDirectory
          storeId={StoreFixtures.any.id}
          taxRequirementPage={TaxRequirementFixtures.anyPage}
        />,
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should list the items and offer the creation form', () => {
      expect(
        screen.getByRole('link', { name: TaxRequirementFixtures.any.name }),
      ).toBeDefined();
      expect(
        screen.getByRole('button', { name: 'Create tax requirement' }),
      ).toBeDefined();
    });
  });
});
