import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../../users/server/userSearchHttpApi.ts'), () => ({
  searchUsersByEmail: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { searchUsersByEmail } from '../../users/server/userSearchHttpApi.ts';
import { searchManagerCandidates } from './searchManagerCandidates.ts';

describe(searchManagerCandidates, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await searchManagerCandidates('shopper');
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });

  describe('when called, and runWithSessionToken() resolves a user page', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (
        searchUsersByEmail as Mock<typeof searchUsersByEmail>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: { items: [UserFixtures.any], page: 1, pageSize: 5 },
      });

      result = await searchManagerCandidates('shopper');
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchUsersByEmail() for the first 5 users', () => {
      expect(searchUsersByEmail).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        'shopper',
        5,
      );
    });

    it('should return the users', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: [UserFixtures.any],
      });
    });
  });
});
