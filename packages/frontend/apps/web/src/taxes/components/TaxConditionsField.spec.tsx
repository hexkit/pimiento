import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type TaxCondition } from '@pimiento/backend-http';
import { cleanup, render, type RenderResult } from '@testing-library/react';

import { readTaxCondition } from '../calculations/readTaxCondition.ts';
import { readTaxListItems } from '../calculations/readTaxListItems.ts';
import { TaxAdministrationFixtures } from '../fixtures/TaxAdministrationFixtures.ts';
import { TaxConditionFixtures } from '../fixtures/TaxConditionFixtures.ts';
import { TaxConditionsField } from './TaxConditionsField.tsx';

function readFields(container: HTMLElement): FormData {
  const form: HTMLFormElement | null = container.querySelector('form');

  if (form === null) {
    throw new Error('Expected a form');
  }

  return new FormData(form);
}

describe(TaxConditionsField, () => {
  describe.each<[string, TaxCondition]>(TaxConditionFixtures.every)(
    'having %s',
    (_: string, fixture: TaxCondition) => {
      describe('when submitted unchanged', () => {
        let result: unknown;

        beforeAll(() => {
          const { container }: RenderResult = render(
            <form>
              <TaxConditionsField
                choices={TaxAdministrationFixtures.anyChoices}
                conditions={[fixture]}
                hint="All must hold."
                name="conditions"
              />
            </form>,
          );

          result = readTaxListItems(
            readFields(container),
            'conditions',
            readTaxCondition,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should submit the same value', () => {
          expect(result).toStrictEqual([fixture]);
        });
      });
    },
  );
});
