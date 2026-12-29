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

import { cleanup, render, screen } from '@testing-library/react';

import { TaxAdministrationFixtures } from '../fixtures/TaxAdministrationFixtures.ts';
import { TaxFixtures } from '../fixtures/TaxFixtures.ts';
import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.ts';
import { TaxRuleList } from './TaxRuleList.tsx';

describe(TaxRuleList, () => {
  describe('having no tax rules', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <TaxRuleList
            choices={TaxAdministrationFixtures.anyChoices}
            tax={TaxFixtures.any}
            taxRules={[]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should say that the tax applies to nothing', () => {
        expect(
          screen.getByText(
            /^This tax applies to nothing until it has a tax rule\./,
          ),
        ).toBeDefined();
      });
    });
  });

  describe('having a tax rule', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <TaxRuleList
            choices={TaxAdministrationFixtures.anyChoices}
            tax={TaxFixtures.any}
            taxRules={[TaxRuleFixtures.any]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should describe it in words with its rank', () => {
        expect(screen.getByText('5.2% on every line')).toBeDefined();
        expect(screen.getByText('30').textContent).toBe('Rank 30');
      });

      it('should offer to change and delete it', () => {
        expect(
          screen.getByRole('button', {
            name: `Delete ${TaxRuleFixtures.any.name}`,
          }),
        ).toBeDefined();
        expect(screen.getByText('Save tax rule')).toBeDefined();
      });
    });
  });
});
