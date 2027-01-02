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
vitest.mock(import('./callWithSessionToken.ts'), () => ({
  callWithSessionToken: vitest.fn(),
}));

import { redirect } from 'next/navigation';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { callWithSessionToken } from './callWithSessionToken.ts';
import { runWithSessionToken } from './runWithSessionToken.ts';

describe(runWithSessionToken, () => {
  let callMock: Mock<(accessToken: string) => Promise<HttpApiResult<unknown>>>;

  beforeAll(() => {
    callMock = vitest.fn();
  });

  describe.each<[string, HttpApiResult<undefined>]>([
    ['a success', HttpApiResultFixtures.withNoValue],
    ['another failure', HttpApiResultFixtures.withCodeForbidden],
  ])(
    'when called, and callWithSessionToken() resolves %s',
    (_: string, resultFixture: HttpApiResult<undefined>) => {
      let result: unknown;

      beforeAll(async () => {
        (callWithSessionToken as Mock).mockResolvedValueOnce(resultFixture);

        result = await runWithSessionToken(callMock);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call callWithSessionToken() with the call', () => {
        expect(callWithSessionToken).toHaveBeenCalledExactlyOnceWith(callMock);
      });

      it('should return the result', () => {
        expect(result).toStrictEqual(resultFixture);
      });
    },
  );

  describe.each<[string, string | undefined, string]>([
    ['a path to return to', '/cart', '/session-ended?next=%2Fcart'],
    ['no path to return to', undefined, '/session-ended'],
  ])(
    'having %s',
    (
      _: string,
      returnPathFixture: string | undefined,
      expectedPath: string,
    ) => {
      describe('when called, and callWithSessionToken() resolves an "authentication-required" failure', () => {
        let thrown: unknown;

        beforeAll(async () => {
          (callWithSessionToken as Mock).mockResolvedValueOnce(
            HttpApiResultFixtures.withCodeAuthenticationRequired,
          );

          try {
            await runWithSessionToken(callMock, returnPathFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call redirect()', () => {
          expect(redirect).toHaveBeenCalledExactlyOnceWith(expectedPath);
          expect(thrown).toStrictEqual(new Error('NEXT_REDIRECT'));
        });
      });
    },
  );
});
