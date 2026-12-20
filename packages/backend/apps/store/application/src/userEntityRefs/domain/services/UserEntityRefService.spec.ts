import { beforeAll, describe, expect, it } from 'vitest';

import { UserEntityRefService } from './UserEntityRefService.js';

const USER_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';
const OTHER_USER_ID_FIXTURE: string = 'd7c3a1f4-58e2-4b6a-9c0d-1e2f3a4b5c6d';

describe(UserEntityRefService, () => {
  let userEntityRefService: UserEntityRefService;

  beforeAll(() => {
    userEntityRefService = new UserEntityRefService();
  });

  describe('.normalizeId', () => {
    describe.each<[string, string, string | undefined]>([
      ['a lowercase UUID', USER_ID_FIXTURE, USER_ID_FIXTURE],
      ['an uppercase UUID', USER_ID_FIXTURE.toUpperCase(), USER_ID_FIXTURE],
      [
        'a UUID without hyphens',
        USER_ID_FIXTURE.replaceAll('-', ''),
        undefined,
      ],
      ['a malformed id', 'not-a-uuid', undefined],
    ])(
      'having %s',
      (_: string, idFixture: string, expected: string | undefined) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = userEntityRefService.normalizeId(idFixture);
          });

          it('should return the normalized id', () => {
            expect(result).toBe(expected);
          });
        });
      },
    );
  });

  describe('.normalizeIds', () => {
    describe('having ids in another case, repeated, and malformed', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userEntityRefService.normalizeIds([
            USER_ID_FIXTURE.toUpperCase(),
            'not-a-uuid',
            OTHER_USER_ID_FIXTURE,
            USER_ID_FIXTURE,
          ]);
        });

        it('should return each well-formed id once, in lowercase, in order', () => {
          expect(result).toStrictEqual([
            USER_ID_FIXTURE,
            OTHER_USER_ID_FIXTURE,
          ]);
        });
      });
    });
  });
});
