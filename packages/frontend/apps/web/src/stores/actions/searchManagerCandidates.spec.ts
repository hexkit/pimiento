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
import { type ManagerCandidateSearchState } from '../models/ManagerCandidateSearchState.ts';
import { searchManagerCandidates } from './searchManagerCandidates.ts';

const PREVIOUS_STATE_FIXTURE: ManagerCandidateSearchState = {
  emailLike: '',
  failureCode: undefined,
  users: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.set('emailLike', '  shopper  ');

  return formData;
}

describe(searchManagerCandidates, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await searchManagerCandidates(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the failure and the trimmed text', () => {
      const expected: ManagerCandidateSearchState = {
        emailLike: 'shopper',
        failureCode: HttpApiResultFixtures.anyFailure.code,
        users: undefined,
      };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and runWithSessionToken() resolves users', () => {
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
        value: { items: [UserFixtures.any], page: 1, pageSize: 10 },
      });

      result = await searchManagerCandidates(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchUsersByEmail() with the session token, the trimmed text and the page size', () => {
      expect(searchUsersByEmail).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        'shopper',
        10,
      );
    });

    it('should return the users', () => {
      const expected: ManagerCandidateSearchState = {
        emailLike: 'shopper',
        failureCode: undefined,
        users: [UserFixtures.any],
      };

      expect(result).toStrictEqual(expected);
    });
  });
});
