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
  describe.each<[string, Record<string, string>, string | undefined]>([
    ['no path to return to', {}, undefined],
    ['a path to return to', { next: '/cart' }, '/cart'],
    ['another site to return to', { next: 'https://example.com' }, undefined],
  ])(
    'having %s',
    (
      _: string,
      searchParamsFixture: Record<string, string>,
      expectedReturnPath: string | undefined,
    ) => {
      describe('when called', () => {
        beforeAll(async () => {
          (
            readWebEnvironment as Mock<typeof readWebEnvironment>
          ).mockResolvedValueOnce(WebEnvironmentFixtures.any);

          render(
            await LoginPage({
              params: Promise.resolve({}),
              searchParams: Promise.resolve(searchParamsFixture),
            }),
          );
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should render SignInForm with the public API URL and the path', () => {
          expect((SignInForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
            httpApiUrl: WebEnvironmentFixtures.any.publicHttpApiUrl,
            returnPath: expectedReturnPath,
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
    },
  );
});
