import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../environment/server/readWebEnvironment.ts'), () => ({
  readWebEnvironment: vitest.fn(),
}));
vitest.mock(import('../../http/api/postToHttpApi.ts'), () => ({
  postToHttpApi: vitest.fn(),
}));
vitest.mock(
  import('../../http/server/buildHttpApiForwardingHeaders.ts'),
  () => ({ buildHttpApiForwardingHeaders: vitest.fn() }),
);

import { type Authentication } from '@pimiento/backend-http';

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiForwardingHeaders } from '../../http/server/buildHttpApiForwardingHeaders.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { signInWithPassword } from './signInWithPassword.ts';

describe(signInWithPassword, () => {
  describe('when called', () => {
    let forwardingHeadersFixture: Readonly<Record<string, string>>;
    let resultFixture: HttpApiResult<Authentication>;

    let result: unknown;

    beforeAll(async () => {
      forwardingHeadersFixture = {
        'Pimiento-Client-Address': '203.0.113.7',
      };
      resultFixture = { isSuccess: true, value: SessionFixtures.any };

      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.withHttpApiForwarding);
      (
        buildHttpApiForwardingHeaders as Mock<
          typeof buildHttpApiForwardingHeaders
        >
      ).mockResolvedValueOnce(forwardingHeadersFixture);
      (postToHttpApi as Mock<typeof postToHttpApi>).mockResolvedValueOnce(
        resultFixture,
      );

      result = await signInWithPassword(UserFixtures.anyPasswordCredentials);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call buildHttpApiForwardingHeaders()', () => {
      expect(buildHttpApiForwardingHeaders).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.withHttpApiForwarding.httpApiForwarding,
      );
    });

    it('should call postToHttpApi() with the server-side API URL and the forwarding headers', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.withHttpApiForwarding.httpApiUrl,
        '/v1/authentications/password',
        UserFixtures.anyPasswordCredentials,
        forwardingHeadersFixture,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toBe(resultFixture);
    });
  });
});
