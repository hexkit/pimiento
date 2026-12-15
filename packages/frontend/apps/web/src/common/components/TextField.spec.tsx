import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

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
});
