import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createTaxRule.ts'), () => ({
  createTaxRule: vitest.fn(),
}));
vitest.mock(import('../actions/updateTaxRule.ts'), () => ({
  updateTaxRule: vitest.fn(),
}));

import {
  type TaxCondition,
  type TaxRule,
  type TaxTreatment,
} from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { createTaxRule } from '../actions/createTaxRule.ts';
import { updateTaxRule } from '../actions/updateTaxRule.ts';
import { readTaxRuleCreation } from '../calculations/readTaxRuleCreation.ts';
import { TaxAdministrationFixtures } from '../fixtures/TaxAdministrationFixtures.ts';
import { TaxConditionFixtures } from '../fixtures/TaxConditionFixtures.ts';
import { TaxFixtures } from '../fixtures/TaxFixtures.ts';
import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.ts';
import { TaxTreatmentFixtures } from '../fixtures/TaxTreatmentFixtures.ts';
import { TaxRuleForm } from './TaxRuleForm.tsx';

function readSubmittedForm(actionMock: Mock): FormData {
  return actionMock.mock.calls[0]?.[1] as FormData;
}

const LARGE_FORM_TIMEOUT_MS: number = 5000;

describe(TaxRuleForm, () => {
  describe.each<[string, TaxRule]>([
    ...TaxConditionFixtures.every.map(
      ([name, condition]: [string, TaxCondition]): [string, TaxRule] => [
        name,
        {
          ...TaxRuleFixtures.withEveryMatch,
          match: {
            ...TaxRuleFixtures.withEveryMatch.match,
            conditions: [condition],
          },
        },
      ],
    ),
    [
      'every kind of condition',
      {
        ...TaxRuleFixtures.withEveryMatch,
        match: {
          ...TaxRuleFixtures.withEveryMatch.match,
          conditions: TaxConditionFixtures.every.map(
            ([, condition]: [string, TaxCondition]): TaxCondition => condition,
          ),
        },
      },
    ],
    ...TaxTreatmentFixtures.everyOfLine.map(
      ([name, treatment]: [string, TaxTreatment]): [string, TaxRule] => [
        name,
        { ...TaxRuleFixtures.any, treatment },
      ],
    ),
  ])('having a tax rule with %s', (_: string, taxRuleFixture: TaxRule) => {
    describe('when submitted unchanged', () => {
      beforeAll(async () => {
        (updateTaxRule as Mock).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: 'Saved',
        });

        render(
          <TaxRuleForm
            choices={TaxAdministrationFixtures.anyChoices}
            proposedRank={40}
            tax={TaxFixtures.any}
            taxRule={taxRuleFixture}
          />,
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'Save tax rule' }),
        );
        await screen.findByText('Saved “Saved”.', undefined, {
          timeout: LARGE_FORM_TIMEOUT_MS,
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should submit the same tax rule', () => {
        const { match, name, rank, treatment, validity }: TaxRule =
          taxRuleFixture;

        expect(
          readTaxRuleCreation(readSubmittedForm(updateTaxRule as Mock)),
        ).toStrictEqual({ match, name, rank, treatment, validity });
      });
    });
  });

  describe.each<[string, TaxRule, boolean]>([
    ['no conditions or tax requirements', TaxRuleFixtures.any, false],
    [
      'a condition',
      {
        ...TaxRuleFixtures.any,
        match: {
          ...TaxRuleFixtures.any.match,
          conditions: [TaxConditionFixtures.buyerKind],
        },
      },
      true,
    ],
    [
      'a tax requirement',
      {
        ...TaxRuleFixtures.any,
        match: { ...TaxRuleFixtures.any.match, taxRequirementIds: ['id'] },
      },
      true,
    ],
  ])(
    'having a tax rule with %s',
    (_: string, taxRuleFixture: TaxRule, expected: boolean) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <TaxRuleForm
              choices={TaxAdministrationFixtures.anyChoices}
              proposedRank={40}
              tax={TaxFixtures.any}
              taxRule={taxRuleFixture}
            />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should open the advanced fields only when they are used', () => {
          expect(screen.getByText('Advanced').closest('details')?.open).toBe(
            expected,
          );
        });
      });
    },
  );

  describe('having no tax rule', () => {
    describe('when submitted, and createTaxRule() resolves a rank already used', () => {
      let rankInput: HTMLInputElement;

      beforeAll(async () => {
        (createTaxRule as Mock).mockResolvedValueOnce({
          failureCode: 'tax-rule-rank-already-used',
          savedCount: 0,
          savedName: undefined,
        });

        render(
          <TaxRuleForm
            choices={TaxAdministrationFixtures.anyChoices}
            proposedRank={40}
            tax={TaxFixtures.any}
          />,
        );
        rankInput = screen.getByLabelText('Rank');

        await userEvent.type(screen.getByLabelText('Tax rule name'), 'Books');
        await userEvent.type(screen.getByLabelText('Rate (%)'), '4');
        await userEvent.click(
          screen.getByRole('button', { name: 'Create tax rule' }),
        );
        await screen.findByRole('alert');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should submit the proposed rank', () => {
        expect(readSubmittedForm(createTaxRule as Mock).get('rank')).toBe('40');
      });

      it('should explain it next to the rank and keep the input', () => {
        expect(rankInput.getAttribute('aria-invalid')).toBe('true');
        expect(
          screen.getByLabelText<HTMLInputElement>('Tax rule name').value,
        ).toBe('Books');
        expect(screen.getByLabelText<HTMLInputElement>('Rate (%)').value).toBe(
          '4',
        );
      });
    });
  });
});
