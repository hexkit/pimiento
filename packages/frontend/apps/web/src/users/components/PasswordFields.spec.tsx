import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { PasswordFields } from './PasswordFields.tsx';

describe(PasswordFields, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<PasswordFields label="New password" />);
    });

    afterAll(() => {
      cleanup();
    });

    it('should render a password and a confirmation field', () => {
      expect(screen.getByLabelText<HTMLInputElement>('New password').name).toBe(
        'password',
      );
      expect(
        screen.getByLabelText<HTMLInputElement>('Repeat the password').name,
      ).toBe('passwordConfirmation');
    });
  });
});
