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

import { deleteEndedSessionCookie } from '../../sessions/server/deleteEndedSessionCookie.ts';
import { GET } from './route.ts';

describe(GET, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      try {
        await GET();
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
      expect(redirect).toHaveBeenCalledExactlyOnceWith('/login');
      expect(result).toStrictEqual(new Error('NEXT_REDIRECT'));
    });
  });
});
