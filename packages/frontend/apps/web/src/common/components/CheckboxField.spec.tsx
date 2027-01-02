import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { CheckboxField } from './CheckboxField.tsx';

describe(CheckboxField, () => {
  describe('when clicked twice', () => {
    let onChangeMock: Mock<(isChecked: boolean) => void>;

    beforeAll(async () => {
      onChangeMock = vitest.fn();

      render(
        <CheckboxField
          isCheckedByDefault={false}
          label="Red"
          name="colors"
          onChange={onChangeMock}
        />,
      );

      await userEvent.dblClick(screen.getByRole('checkbox', { name: 'Red' }));
    });

    afterAll(() => {
      cleanup();
    });

    it('should call onChange() with each state', () => {
      expect(onChangeMock.mock.calls).toStrictEqual([[true], [false]]);
    });
  });

  describe('having a hint', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <CheckboxField
            hint="The color of a pepper."
            isCheckedByDefault
            label="Red"
            name="colors"
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should describe the checkbox with it', () => {
        expect(
          screen.getByRole('checkbox', {
            description: 'The color of a pepper.',
            name: 'Red',
          }),
        ).toBeDefined();
      });
    });
  });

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
