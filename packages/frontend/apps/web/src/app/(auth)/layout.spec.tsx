import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import AuthLayout from './layout.tsx';

describe(AuthLayout, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <AuthLayout params={Promise.resolve({})}>
          <p>Form</p>
        </AuthLayout>,
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should render the page in the main landmark', () => {
      expect(screen.getByRole('main').textContent).toContain('Form');
    });
  });
});
