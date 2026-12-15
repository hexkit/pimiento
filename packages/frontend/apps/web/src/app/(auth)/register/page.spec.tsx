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
vitest.mock(import('../../../users/components/SignUpForm.tsx'), () => ({
  SignUpForm: vitest.fn<() => React.JSX.Element>(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { WebEnvironmentFixtures } from '../../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { SignUpForm } from '../../../users/components/SignUpForm.tsx';
import RegisterPage from './page.tsx';

describe(RegisterPage, () => {
  describe('when called', () => {
    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);

      render(await RegisterPage());
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render SignUpForm with the public API URL', () => {
      expect((SignUpForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
        httpApiUrl: WebEnvironmentFixtures.any.publicHttpApiUrl,
      });
    });

    it('should link to the sign in page', () => {
      expect(
        screen.getByRole('link', { name: 'Sign in' }).getAttribute('href'),
      ).toBe('/login');
    });
  });
});
