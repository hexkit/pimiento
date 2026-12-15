import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(
  import('../../../environment/server/readWebEnvironment.ts'),
  () => ({
    readWebEnvironment: vitest.fn(),
  }),
);
vitest.mock(import('../../../users/components/SignInForm.tsx'), () => ({
  SignInForm: vitest.fn<() => React.JSX.Element>(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { WebEnvironmentFixtures } from '../../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { SignInForm } from '../../../users/components/SignInForm.tsx';
import LoginPage from './page.tsx';

describe(LoginPage, () => {
  describe('when called', () => {
    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);

      render(await LoginPage());
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render SignInForm with the public API URL', () => {
      expect((SignInForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
        httpApiUrl: WebEnvironmentFixtures.any.publicHttpApiUrl,
      });
    });

    it('should link to the sign up page', () => {
      expect(
        screen
          .getByRole('link', { name: 'Create an account' })
          .getAttribute('href'),
      ).toBe('/register');
    });
  });
});
