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
vitest.mock(import('../../../sessions/server/getCurrentSession.ts'), () => ({
  getCurrentSession: vitest.fn(),
}));
vitest.mock(import('../../../users/components/AccountOverview.tsx'), () => ({
  AccountOverview: vitest.fn<() => React.JSX.Element>(),
}));

import { redirect } from 'next/navigation';

import { WebEnvironmentFixtures } from '../../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { SessionFixtures } from '../../../sessions/fixtures/SessionFixtures.ts';
import { getCurrentSession } from '../../../sessions/server/getCurrentSession.ts';
import { AccountOverview } from '../../../users/components/AccountOverview.tsx';
import AccountPage from './page.tsx';

describe(AccountPage, () => {
  describe('when called, and getCurrentSession() resolves undefined', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        getCurrentSession as Mock<typeof getCurrentSession>
      ).mockResolvedValueOnce(undefined);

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
      expect(redirect).toHaveBeenCalledExactlyOnceWith('/login');
      expect(result).toStrictEqual(new Error('NEXT_REDIRECT'));
    });
  });

  describe('when called, and getCurrentSession() resolves a session', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        getCurrentSession as Mock<typeof getCurrentSession>
      ).mockResolvedValueOnce(SessionFixtures.any);
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);

      result = await AccountPage();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the account overview of the session user', () => {
      expect(result).toStrictEqual(
        <AccountOverview
          httpApiUrl={WebEnvironmentFixtures.any.publicHttpApiUrl}
          user={SessionFixtures.any.user}
        />,
      );
    });
  });
});
