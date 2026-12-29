import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type TaxTreatment } from '@pimiento/backend-http';
import {
  cleanup,
  render,
  type RenderResult,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { readTaxTreatment } from '../calculations/readTaxTreatment.ts';
import { TaxTreatmentFixtures } from '../fixtures/TaxTreatmentFixtures.ts';
import { TaxTreatmentFields } from './TaxTreatmentFields.tsx';

function readFields(container: HTMLElement): FormData {
  const form: HTMLFormElement | null = container.querySelector('form');

  if (form === null) {
    throw new Error('Expected a form');
  }

  return new FormData(form);
}

describe(TaxTreatmentFields, () => {
  describe.each<[string, TaxTreatment]>(TaxTreatmentFixtures.everyOfLine)(
    'having %s',
    (_: string, fixture: TaxTreatment) => {
      describe('when submitted unchanged', () => {
        let result: unknown;

        beforeAll(() => {
          const { container }: RenderResult = render(
            <form>
              <TaxTreatmentFields
                currencies={[CurrencyFixtures.any]}
                scope="line"
                treatment={fixture}
              />
            </form>,
          );

          result = readTaxTreatment(readFields(container));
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

  describe('having an order fee', () => {
    describe('when submitted unchanged', () => {
      let container: HTMLElement;

      beforeAll(() => {
        ({ container } = render(
          <form>
            <TaxTreatmentFields
              currencies={[CurrencyFixtures.any]}
              scope="order"
              treatment={TaxTreatmentFixtures.orderFee}
            />
          </form>,
        ));
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit the same value', () => {
        expect(readTaxTreatment(readFields(container))).toStrictEqual(
          TaxTreatmentFixtures.orderFee,
        );
      });

      it('should offer only a fixed fee and no tax', () => {
        expect(
          [
            ...screen.getByLabelText<HTMLSelectElement>('How much is the tax?')
              .options,
          ].map(({ text }: HTMLOptionElement): string => text),
        ).toStrictEqual(['A fixed fee', 'No tax']);
      });
    });
  });

  describe('having no treatment', () => {
    describe('when brackets are chosen and filled in', () => {
      let container: HTMLElement;

      beforeAll(async () => {
        ({ container } = render(
          <form>
            <TaxTreatmentFields
              currencies={[CurrencyFixtures.any]}
              scope="line"
              treatment={undefined}
            />
          </form>,
        ));

        await userEvent.selectOptions(
          screen.getByLabelText('How much is the tax?'),
          'brackets',
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'Add a bracket' }),
        );
        await userEvent.type(
          screen.getAllByLabelText('From')[1] as HTMLElement,
          '110',
        );
        await userEvent.type(
          screen.getAllByLabelText('Rate (%)')[1] as HTMLElement,
          '4',
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit the brackets', () => {
        expect(readTaxTreatment(readFields(container))).toStrictEqual({
          formula: {
            baseMultiplier: null,
            deductionAttributeKey: null,
            rate: {
              brackets: [
                {
                  from: { decimals: 0, value: 0 },
                  rate: { decimals: 2, value: 0 },
                },
                {
                  from: { decimals: 0, value: 110 },
                  rate: { decimals: 2, value: 4 },
                },
              ],
              currencyCode: 'usd',
              mode: 'whole',
              type: 'brackets',
            },
            rateIncludesItself: false,
            type: 'percentage',
          },
          type: 'taxed',
        });
      });
    });

    describe.each<['unit' | 'untaxed', string]>([
      ['unit', 'Amount'],
      ['untaxed', 'Why is there no tax?'],
    ])(
      'when "%s" is chosen',
      (kindFixture: 'unit' | 'untaxed', expectedLabel: string) => {
        beforeAll(async () => {
          render(
            <TaxTreatmentFields
              currencies={[CurrencyFixtures.any]}
              scope="line"
              treatment={undefined}
            />,
          );

          await userEvent.selectOptions(
            screen.getByLabelText('How much is the tax?'),
            kindFixture,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should show its fields', () => {
          expect(screen.getByLabelText(expectedLabel)).toBeDefined();
        });
      },
    );

    describe('when an order tax has no treatment', () => {
      beforeAll(() => {
        render(
          <TaxTreatmentFields
            currencies={[CurrencyFixtures.any]}
            scope="order"
            treatment={undefined}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for the fixed fee', () => {
        expect(screen.getByLabelText('Amount')).toBeDefined();
      });
    });
  });
});
