import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/createTaxRule.ts'), () => ({
  createTaxRule: vitest.fn(),
}));
vitest.mock(import('../actions/updateTaxRule.ts'), () => ({
  updateTaxRule: vitest.fn(),
}));
vitest.mock(import('../actions/deleteTaxRule.ts'), () => ({
  deleteTaxRule: vitest.fn(),
}));
vitest.mock(import('../actions/updateTaxRelations.ts'), () => ({
  updateTaxRelations: vitest.fn(),
}));
vitest.mock(import('../actions/updateTaxSettings.ts'), () => ({
  updateTaxSettings: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { TaxAdministrationFixtures } from '../fixtures/TaxAdministrationFixtures.ts';
import { TaxFixtures } from '../fixtures/TaxFixtures.ts';
import { TaxOverview } from './TaxOverview.tsx';

function readHeadings(): string[] {
  return screen
    .getAllByRole('heading')
    .map(({ textContent }: HTMLElement): string => textContent);
}

describe(TaxOverview, () => {
  describe('having a tax for each item', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <TaxOverview taxAdministration={TaxAdministrationFixtures.any} />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render the tax rules, the relations and the settings', () => {
        expect(readHeadings()).toStrictEqual([
          'Tax rules',
          'New tax rule',
          'Relations',
          'Settings',
        ]);
      });

      it('should propose the highest rank plus 10', () => {
        expect(
          screen
            .getAllByLabelText<HTMLInputElement>('Rank')
            .map(({ value }: HTMLInputElement): string => value),
        ).toStrictEqual(['30', '40']);
      });
    });
  });

  describe('having a tax for the whole order', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <TaxOverview
            taxAdministration={{
              ...TaxAdministrationFixtures.any,
              tax: TaxFixtures.withScopeOrder,
              taxRules: [],
            }}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render no relations', () => {
        expect(readHeadings()).toStrictEqual([
          'Tax rules',
          'New tax rule',
          'Settings',
        ]);
      });

      it('should propose rank 10', () => {
        expect(screen.getByLabelText<HTMLInputElement>('Rank').value).toBe(
          '10',
        );
      });
    });
  });
});
