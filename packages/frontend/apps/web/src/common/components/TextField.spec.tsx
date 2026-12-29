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

import { TextField } from './TextField.tsx';

describe(TextField, () => {
  describe('having a hint', () => {
    describe('when called', () => {
      let input: HTMLInputElement;

      beforeAll(() => {
        render(
          <TextField
            autoComplete="new-password"
            hint="8 to 128 characters."
            label="Password"
            maxLength={128}
            minLength={8}
            name="password"
            type="password"
          />,
        );

        input = screen.getByLabelText('Password');
      });

      afterAll(() => {
        cleanup();
      });

      it('should render a required input', () => {
        expect(input.name).toBe('password');
        expect(input.type).toBe('password');
        expect(input.required).toBe(true);
        expect(input.minLength).toBe(8);
        expect(input.maxLength).toBe(128);
      });

      it('should describe the input with the hint', () => {
        expect(screen.getByText('8 to 128 characters.').id).toBe(
          input.getAttribute('aria-describedby'),
        );
      });
    });
  });

  describe('having no hint', () => {
    describe('when called', () => {
      let input: HTMLInputElement;

      beforeAll(() => {
        render(
          <TextField
            autoComplete="email"
            defaultValue="shopper@pimiento.test"
            label="Email"
            name="email"
            type="email"
          />,
        );

        input = screen.getByLabelText('Email');
      });

      afterAll(() => {
        cleanup();
      });

      it('should render the default value without a description', () => {
        expect(input.value).toBe('shopper@pimiento.test');
        expect(input.hasAttribute('aria-describedby')).toBe(false);
      });
    });
  });

  describe('having an onChange handler', () => {
    describe('when text is typed', () => {
      let onChangeMock: Mock<
        (event: React.ChangeEvent<HTMLInputElement>) => void
      >;

      beforeAll(async () => {
        onChangeMock = vitest.fn();

        render(
          <TextField
            autoComplete="off"
            label="Store name"
            name="search"
            onChange={onChangeMock}
            type="search"
          />,
        );

        await userEvent.type(screen.getByLabelText('Store name'), 'a');
      });

      afterAll(() => {
        cleanup();
      });

      it('should call onChange()', () => {
        expect(onChangeMock).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('having an optional number', () => {
    describe('when called', () => {
      let input: HTMLInputElement;

      beforeAll(() => {
        render(
          <TextField
            autoComplete="off"
            isRequired={false}
            label="Weight"
            min={0}
            name="weight"
            step="any"
            type="number"
          />,
        );

        input = screen.getByLabelText('Weight');
      });

      afterAll(() => {
        cleanup();
      });

      it('should render an optional number input', () => {
        expect(input.type).toBe('number');
        expect(input.required).toBe(false);
        expect(input.min).toBe('0');
        expect(input.step).toBe('any');
      });
    });
  });

  describe('having an error and a hint', () => {
    describe('when called', () => {
      let input: HTMLInputElement;

      beforeAll(() => {
        render(
          <TextField
            autoComplete="off"
            error="Already used."
            hint="A whole number."
            label="Rank"
            name="rank"
            type="number"
          />,
        );

        input = screen.getByLabelText('Rank');
      });

      afterAll(() => {
        cleanup();
      });

      it('should mark the input as invalid and describe it with both', () => {
        expect(input.getAttribute('aria-invalid')).toBe('true');
        expect(input.getAttribute('aria-describedby')).toBe(
          `${screen.getByText('Already used.').id} ${screen.getByText('A whole number.').id}`,
        );
      });
    });
  });
});
