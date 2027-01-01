import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  type Mocked,
  vitest,
} from 'vitest';

vitest.mock(import('next/headers'), () => ({ cookies: vitest.fn() }));

import { cookies } from 'next/headers';

import { readCountryCookie, writeCountryCookie } from './countryCookie.ts';

type CookieStore = Awaited<ReturnType<typeof cookies>>;

describe('countryCookie', () => {
  let cookieStoreMock: Mocked<Pick<CookieStore, 'get' | 'set'>>;

  beforeAll(() => {
    cookieStoreMock = { get: vitest.fn(), set: vitest.fn() };

    (cookies as Mock<typeof cookies>).mockResolvedValue(
      cookieStoreMock as unknown as CookieStore,
    );
  });

  describe(readCountryCookie, () => {
    describe.each<[string, string | undefined, string | undefined]>([
      ['a country code', 'PT', 'PT'],
      ['a text that is not a country code', '<script>', undefined],
      ['no cookie', undefined, undefined],
    ])(
      'when called, and cookieStore.get() returns %s',
      (
        _: string,
        valueFixture: string | undefined,
        expectedResult: string | undefined,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          cookieStoreMock.get.mockReturnValueOnce(
            valueFixture === undefined
              ? undefined
              : { name: 'pimiento_country', value: valueFixture },
          );

          result = await readCountryCookie();
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call cookieStore.get()', () => {
          expect(cookieStoreMock.get).toHaveBeenCalledExactlyOnceWith(
            'pimiento_country',
          );
        });

        it('should return the country code, or else undefined', () => {
          expect(result).toBe(expectedResult);
        });
      },
    );
  });

  describe(writeCountryCookie, () => {
    describe.each<[string, string, boolean]>([
      ['production', 'production', true],
      ['development', 'development', false],
    ])(
      'when called in %s',
      (_: string, nodeEnvironmentFixture: string, expectedSecure: boolean) => {
        beforeAll(async () => {
          vitest.stubEnv('NODE_ENV', nodeEnvironmentFixture);

          await writeCountryCookie('PT');
        });

        afterAll(() => {
          vitest.unstubAllEnvs();
          vitest.clearAllMocks();
        });

        it('should set an HTTP-only cookie that lasts a year', () => {
          expect(cookieStoreMock.set).toHaveBeenCalledExactlyOnceWith(
            'pimiento_country',
            'PT',
            {
              httpOnly: true,
              maxAge: 31_536_000,
              path: '/',
              sameSite: 'lax',
              secure: expectedSecure,
            },
          );
        });
      },
    );
  });
});
