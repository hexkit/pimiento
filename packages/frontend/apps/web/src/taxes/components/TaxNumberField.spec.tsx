import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { TaxNumberField } from './TaxNumberField.tsx';

describe(TaxNumberField, () => {
  describe.each<['amount' | 'percentage', string, boolean]>([
    ['amount', '10.12345678', true],
    ['amount', '10,5', false],
    ['percentage', '5.123456', true],
    ['percentage', '5.1234567', false],
    ['percentage', '5%', false],
  ])(
    'having kind "%s" and value "%s"',
    (
      kindFixture: 'amount' | 'percentage',
      valueFixture: string,
      expected: boolean,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <TaxNumberField
              defaultValue={valueFixture}
              kind={kindFixture}
              label="Number"
              name="number"
            />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should tell whether the value is valid', () => {
          expect(
            screen.getByLabelText<HTMLInputElement>('Number').validity.valid,
          ).toBe(expected);
        });
      });
    },
  );
});
