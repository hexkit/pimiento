import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/updateTaxRelations.ts'), () => ({
  updateTaxRelations: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { updateTaxRelations } from '../actions/updateTaxRelations.ts';
import { readTaxRelationsUpdate } from '../calculations/readTaxRelationsUpdate.ts';
import { TaxAdministrationFixtures } from '../fixtures/TaxAdministrationFixtures.ts';
import { TaxFixtures } from '../fixtures/TaxFixtures.ts';
import { TaxRelationsForm } from './TaxRelationsForm.tsx';

describe(TaxRelationsForm, () => {
  describe('having no other tax', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <TaxRelationsForm
            choices={{
              ...TaxAdministrationFixtures.anyChoices,
              taxes: [TaxFixtures.any, TaxFixtures.withScopeOrder],
            }}
            tax={TaxFixtures.any}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should say that there is no tax to relate it with', () => {
        expect(
          screen.getByText('This store has no other tax to relate it with.'),
        ).toBeDefined();
      });
    });
  });

  describe('having a tax with a relation', () => {
    describe('when submitted unchanged, and updateTaxRelations() resolves a cycle', () => {
      beforeAll(async () => {
        (updateTaxRelations as Mock).mockResolvedValueOnce({
          failureCode: 'tax-relation-cycle',
          savedCount: 0,
          savedName: undefined,
        });

        render(
          <TaxRelationsForm
            choices={TaxAdministrationFixtures.anyChoices}
            tax={TaxFixtures.withRelations}
          />,
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'Save relations' }),
        );
        await screen.findByRole('alert');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should submit the same relations', () => {
        expect(
          readTaxRelationsUpdate(
            (updateTaxRelations as Mock).mock.calls[0]?.[1] as FormData,
          ),
        ).toStrictEqual({ relations: TaxFixtures.withRelations.relations });
      });

      it('should explain the cycle and keep the input', () => {
        expect(screen.getByRole('alert').textContent).toContain(
          'this tax would depend on itself',
        );
        expect(
          screen.getByLabelText<HTMLSelectElement>('Other tax').value,
        ).toBe(TaxFixtures.anyOther.id);
      });
    });
  });

  describe('having a tax without relations', () => {
    describe('when a relation is added', () => {
      beforeAll(async () => {
        render(
          <TaxRelationsForm
            choices={TaxAdministrationFixtures.anyChoices}
            tax={TaxFixtures.any}
          />,
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'Add a relation' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer only the other taxes and say what the relation does', () => {
        expect(
          [
            ...screen.getByLabelText<HTMLSelectElement>('Other tax').options,
          ].map(({ text }: HTMLOptionElement): string => text),
        ).toStrictEqual([TaxFixtures.anyOther.name]);
        expect(
          screen.getByText(
            'This tax is calculated on the price plus the other tax, such as a VAT on top of an excise.',
          ),
        ).toBeDefined();
      });
    });
  });
});
