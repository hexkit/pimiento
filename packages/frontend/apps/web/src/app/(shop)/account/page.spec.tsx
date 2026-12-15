import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  redirect: vitest.fn((): never => {
    throw new Error('NEXT_REDIRECT');
  }),
}));
vitest.mock(
  import('../../../environment/server/readWebEnvironment.ts'),
  () => ({
    readWebEnvironment: vitest.fn(),
  }),
);
vitest.mock(import('../../../users/server/getCurrentUser.ts'), () => ({
  getCurrentUser: vitest.fn(),
}));
vitest.mock(import('../../../users/components/AccountOverview.tsx'), () => ({
  AccountOverview: vitest.fn<() => React.JSX.Element>(),
}));

import { redirect } from 'next/navigation';

import { WebEnvironmentFixtures } from '../../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { AccountOverview } from '../../../users/components/AccountOverview.tsx';
import { UserFixtures } from '../../../users/fixtures/UserFixtures.ts';
import { getCurrentUser } from '../../../users/server/getCurrentUser.ts';
import AccountPage from './page.tsx';

describe(AccountPage, () => {
  describe('when called, and getCurrentUser() resolves undefined', () => {
    let result: unknown;

    beforeAll(async () => {
      (getCurrentUser as Mock<typeof getCurrentUser>).mockResolvedValueOnce(
        undefined,
      );

      try {
        await AccountPage();
      } catch (error: unknown) {
        result = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call redirect()', () => {
      expect(redirect).toHaveBeenCalledExactlyOnceWith('/session-ended');
      expect(result).toStrictEqual(new Error('NEXT_REDIRECT'));
    });
  });

  describe('when called, and getCurrentUser() resolves a user', () => {
    let result: unknown;

    beforeAll(async () => {
      (getCurrentUser as Mock<typeof getCurrentUser>).mockResolvedValueOnce(
        UserFixtures.any,
      );
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);

      result = await AccountPage();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the account overview of the current user', () => {
      expect(result).toStrictEqual(
        <AccountOverview
          httpApiUrl={WebEnvironmentFixtures.any.publicHttpApiUrl}
          user={UserFixtures.any}
        />,
      );
    });
  });

  describe('when called, and getCurrentUser() rejects', () => {
    let errorFixture: Error;
    let result: unknown;

    beforeAll(async () => {
      errorFixture = new Error('service unavailable');

      (getCurrentUser as Mock<typeof getCurrentUser>).mockRejectedValueOnce(
        errorFixture,
      );

      try {
        await AccountPage();
      } catch (error: unknown) {
        result = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call redirect()', () => {
      expect(redirect).not.toHaveBeenCalled();
    });

    it('should throw the rejection', () => {
      expect(result).toBe(errorFixture);
    });
  });
});
