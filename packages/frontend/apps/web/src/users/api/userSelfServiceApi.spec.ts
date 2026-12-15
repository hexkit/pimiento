import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../http/api/postToHttpApi.ts'), () => ({
  postToHttpApi: vitest.fn(),
}));

import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { UserFixtures } from '../fixtures/UserFixtures.ts';
import {
  requestEmailVerification,
  requestPasswordReset,
  resetPassword,
  signUpWithPassword,
  verifyEmail,
} from './userSelfServiceApi.ts';

const HTTP_API_URL_FIXTURE: string = 'https://api.pimiento.test';

interface ApiCallCase {
  body: object;
  call: () => Promise<HttpApiResult<unknown>>;
  name: string;
  path: string;
}

const API_CALL_CASES: ApiCallCase[] = [
  {
    body: { email: UserFixtures.any.email },
    call: async () =>
      requestEmailVerification(HTTP_API_URL_FIXTURE, {
        email: UserFixtures.any.email,
      }),
    name: 'requestEmailVerification',
    path: '/v1/email-verification-requests',
  },
  {
    body: { email: UserFixtures.any.email },
    call: async () =>
      requestPasswordReset(HTTP_API_URL_FIXTURE, {
        email: UserFixtures.any.email,
      }),
    name: 'requestPasswordReset',
    path: '/v1/password-reset-requests',
  },
  {
    body: {
      password: 'pepper-password',
      token: UserFixtures.anySelfServiceToken,
    },
    call: async () =>
      resetPassword(HTTP_API_URL_FIXTURE, {
        password: 'pepper-password',
        token: UserFixtures.anySelfServiceToken,
      }),
    name: 'resetPassword',
    path: '/v1/password-resets',
  },
  {
    body: UserFixtures.anyPasswordCredentials,
    call: async () =>
      signUpWithPassword(
        HTTP_API_URL_FIXTURE,
        UserFixtures.anyPasswordCredentials,
      ),
    name: 'signUpWithPassword',
    path: '/v1/users/password',
  },
  {
    body: { token: UserFixtures.anySelfServiceToken },
    call: async () =>
      verifyEmail(HTTP_API_URL_FIXTURE, {
        token: UserFixtures.anySelfServiceToken,
      }),
    name: 'verifyEmail',
    path: '/v1/email-verifications',
  },
];

describe('userSelfServiceApi', () => {
  describe.each<ApiCallCase>(API_CALL_CASES)(
    '$name',
    ({ body, call, path }: ApiCallCase) => {
      describe('when called', () => {
        let resultFixture: HttpApiResult<undefined>;

        let result: unknown;

        beforeAll(async () => {
          resultFixture = HttpApiResultFixtures.withNoValue;

          (postToHttpApi as Mock<typeof postToHttpApi>).mockResolvedValueOnce(
            resultFixture,
          );

          result = await call();
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call postToHttpApi()', () => {
          expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
            HTTP_API_URL_FIXTURE,
            path,
            body,
          );
        });

        it('should return the HttpApiResult', () => {
          expect(result).toBe(resultFixture);
        });
      });
    },
  );
});
