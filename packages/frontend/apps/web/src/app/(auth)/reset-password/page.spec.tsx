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
vitest.mock(import('../../../users/components/PasswordResetForm.tsx'), () => ({
  PasswordResetForm: vitest.fn<() => React.JSX.Element>(),
}));
vitest.mock(
  import('../../../users/components/PasswordResetRequest.tsx'),
  () => ({
    PasswordResetRequest: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { cleanup, render } from '@testing-library/react';

import { WebEnvironmentFixtures } from '../../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { PasswordResetForm } from '../../../users/components/PasswordResetForm.tsx';
import { PasswordResetRequest } from '../../../users/components/PasswordResetRequest.tsx';
import { UserFixtures } from '../../../users/fixtures/UserFixtures.ts';
import ResetPasswordPage from './page.tsx';

async function renderResetPasswordPage(
  token: string | undefined,
): Promise<void> {
  (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValueOnce(
    WebEnvironmentFixtures.any,
  );

  render(
    await ResetPasswordPage({
      params: Promise.resolve({}),
      searchParams: Promise.resolve({ token }),
    }),
  );
}

describe(ResetPasswordPage, () => {
  describe('having a well-formed token', () => {
    describe('when called', () => {
      beforeAll(async () => {
        await renderResetPasswordPage(UserFixtures.anySelfServiceToken);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render PasswordResetForm with the token', () => {
        expect((PasswordResetForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          httpApiUrl: WebEnvironmentFixtures.any.publicHttpApiUrl,
          token: UserFixtures.anySelfServiceToken,
        });
      });
    });
  });

  describe('having no token', () => {
    describe('when called', () => {
      beforeAll(async () => {
        await renderResetPasswordPage(undefined);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render PasswordResetRequest instead', () => {
        expect(PasswordResetForm).not.toHaveBeenCalled();
        expect((PasswordResetRequest as Mock).mock.calls[0]?.[0]).toStrictEqual(
          { httpApiUrl: WebEnvironmentFixtures.any.publicHttpApiUrl },
        );
      });
    });
  });
});
