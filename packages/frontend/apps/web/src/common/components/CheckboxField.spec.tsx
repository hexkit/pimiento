import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { CheckboxField } from './CheckboxField.tsx';

describe(CheckboxField, () => {
  describe.each<[string, boolean, string | undefined, string]>([
    ['no value', false, undefined, 'true'],
    ['a value, checked by default', true, 'red', 'red'],
  ])(
    'having %s',
    (
      _: string,
      isCheckedByDefaultFixture: boolean,
      valueFixture: string | undefined,
      expectedValue: string,
    ) => {
      describe('when called', () => {
        let checkbox: HTMLInputElement;

        beforeAll(() => {
          render(
            <CheckboxField
              isCheckedByDefault={isCheckedByDefaultFixture}
              label="Red"
              name="colors"
              {...(valueFixture === undefined ? {} : { value: valueFixture })}
            />,
          );

          checkbox = screen.getByRole('checkbox', { name: 'Red' });
        });

        afterAll(() => {
          cleanup();
        });

        it('should render the checkbox', () => {
          expect(checkbox.name).toBe('colors');
          expect(checkbox.value).toBe(expectedValue);
          expect(checkbox.checked).toBe(isCheckedByDefaultFixture);
        });
      });
    },
  );
});
