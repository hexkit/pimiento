import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { TaxCurrencyField } from './TaxCurrencyField.tsx';

describe(TaxCurrencyField, () => {
  describe.each<[string, string | undefined, string, string[]]>([
    ['no currency', undefined, 'usd', ['usd']],
    ['a listed currency', 'usd', 'usd', ['usd']],
    ['an unlisted currency', 'eur', 'eur', ['eur', 'usd']],
  ])(
    'having %s',
    (
      _: string,
      currencyCodeFixture: string | undefined,
      expectedValue: string,
      expectedValues: string[],
    ) => {
      describe('when called', () => {
        let select: HTMLSelectElement;

        beforeAll(() => {
          render(
            <TaxCurrencyField
              currencies={[CurrencyFixtures.any]}
              currencyCode={currencyCodeFixture}
              name="currencyCode"
            />,
          );
          select = screen.getByLabelText('Currency');
        });

        afterAll(() => {
          cleanup();
        });

        it('should select the currency', () => {
          expect(select.value).toBe(expectedValue);
          expect(
            [...select.options].map(
              ({ value }: HTMLOptionElement): string => value,
            ),
          ).toStrictEqual(expectedValues);
        });
      });
    },
  );
});
