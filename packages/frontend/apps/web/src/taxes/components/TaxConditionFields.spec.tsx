import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type TaxCondition } from '@pimiento/backend-http';
import {
  cleanup,
  render,
  type RenderResult,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { readTaxCondition } from '../calculations/readTaxCondition.ts';
import { TaxAdministrationFixtures } from '../fixtures/TaxAdministrationFixtures.ts';
import { TaxConditionFixtures } from '../fixtures/TaxConditionFixtures.ts';
import { TaxConditionFields } from './TaxConditionFields.tsx';

function readFields(container: HTMLElement): FormData {
  const form: HTMLFormElement | null = container.querySelector('form');

  if (form === null) {
    throw new Error('Expected a form');
  }

  return new FormData(form);
}

describe(TaxConditionFields, () => {
  describe.each<[string, TaxCondition]>(TaxConditionFixtures.every)(
    'having %s',
    (_: string, fixture: TaxCondition) => {
      describe('when submitted unchanged', () => {
        let result: unknown;

        beforeAll(() => {
          const { container }: RenderResult = render(
            <form>
              <TaxConditionFields
                choices={TaxAdministrationFixtures.anyChoices}
                condition={fixture}
                conditionPath="condition"
              />
            </form>,
          );

          result = readTaxCondition(readFields(container), 'condition');
        });

        afterAll(() => {
          cleanup();
        });

        it('should submit the same value', () => {
          expect(result).toStrictEqual(fixture);
        });
      });
    },
  );

  describe('when another type is selected', () => {
    beforeAll(async () => {
      render(
        <TaxConditionFields
          choices={TaxAdministrationFixtures.anyChoices}
          condition={TaxConditionFixtures.buyerKind}
          conditionPath="condition"
        />,
      );

      await userEvent.selectOptions(
        screen.getByLabelText('About'),
        'order-amount',
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should show the fields of that type', () => {
      expect(screen.queryByLabelText('The buyer is')).toBeNull();
      expect(screen.getByLabelText<HTMLInputElement>('From').value).toBe('');
      expect(screen.getByLabelText<HTMLInputElement>('Under').value).toBe('');
    });
  });
});
