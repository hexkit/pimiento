import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  redirect: vitest.fn((): never => {
    throw new Error('NEXT_REDIRECT');
  }),
}));
vitest.mock(
  import('../../sessions/server/deleteEndedSessionCookie.ts'),
  () => ({
    deleteEndedSessionCookie: vitest.fn(),
  }),
);

import { redirect } from 'next/navigation';
import { NextRequest } from 'next/server';

import { deleteEndedSessionCookie } from '../../sessions/server/deleteEndedSessionCookie.ts';
import { GET } from './route.ts';

describe(GET, () => {
  describe.each<[string, string, string]>([
    ['no path to return to', '', '/login'],
    ['a path to return to', '?next=%2Fcart', '/login?next=%2Fcart'],
    ['another site to return to', '?next=%2F%2Fexample.com', '/login'],
  ])('having %s', (_: string, queryFixture: string, expectedPath: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        try {
          await GET(
            new NextRequest(
              `https://pimiento.test/session-ended${queryFixture}`,
            ),
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call deleteEndedSessionCookie()', () => {
        expect(deleteEndedSessionCookie).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call redirect()', () => {
        expect(redirect).toHaveBeenCalledExactlyOnceWith(expectedPath);
        expect(result).toStrictEqual(new Error('NEXT_REDIRECT'));
      });
    });
  });
});
