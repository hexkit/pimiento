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
vitest.mock(import('../../../users/components/EmailVerification.tsx'), () => ({
  EmailVerification: vitest.fn<() => React.JSX.Element>(),
}));
vitest.mock(
  import('../../../users/components/VerificationEmailRequest.tsx'),
  () => ({ VerificationEmailRequest: vitest.fn<() => React.JSX.Element>() }),
);

import { cleanup, render } from '@testing-library/react';

import { WebEnvironmentFixtures } from '../../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { EmailVerification } from '../../../users/components/EmailVerification.tsx';
import { VerificationEmailRequest } from '../../../users/components/VerificationEmailRequest.tsx';
import { UserFixtures } from '../../../users/fixtures/UserFixtures.ts';
import VerifyEmailPage from './page.tsx';

async function renderVerifyEmailPage(token: string | undefined): Promise<void> {
  (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValueOnce(
    WebEnvironmentFixtures.any,
  );

  render(
    await VerifyEmailPage({
      params: Promise.resolve({}),
      searchParams: Promise.resolve({ token }),
    }),
  );
}

describe(VerifyEmailPage, () => {
  describe('having a well-formed token', () => {
    describe('when called', () => {
      beforeAll(async () => {
        await renderVerifyEmailPage(UserFixtures.anySelfServiceToken);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render EmailVerification with the token', () => {
        expect((EmailVerification as Mock).mock.calls[0]?.[0]).toStrictEqual({
          httpApiUrl: WebEnvironmentFixtures.any.publicHttpApiUrl,
          token: UserFixtures.anySelfServiceToken,
        });
      });
    });
  });

  describe('having no token', () => {
    describe('when called', () => {
      beforeAll(async () => {
        await renderVerifyEmailPage(undefined);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render VerificationEmailRequest instead', () => {
        expect(EmailVerification).not.toHaveBeenCalled();
        expect(
          (VerificationEmailRequest as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          httpApiUrl: WebEnvironmentFixtures.any.publicHttpApiUrl,
        });
      });
    });
  });
});
