import { beforeAll, describe, expect, it } from 'vitest';

import { StoreEntityRefService } from './StoreEntityRefService.js';

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const OTHER_STORE_ID_FIXTURE: string = 'd7c3a1f4-58e2-4b6a-9c0d-1e2f3a4b5c6d';

describe(StoreEntityRefService, () => {
  let storeEntityRefService: StoreEntityRefService;

  beforeAll(() => {
    storeEntityRefService = new StoreEntityRefService();
  });

  describe('.normalizeId', () => {
    describe.each<[string, string, string | undefined]>([
      ['a lowercase UUID', STORE_ID_FIXTURE, STORE_ID_FIXTURE],
      ['an uppercase UUID', STORE_ID_FIXTURE.toUpperCase(), STORE_ID_FIXTURE],
      [
        'a UUID without hyphens',
        STORE_ID_FIXTURE.replaceAll('-', ''),
        undefined,
      ],
      ['a malformed id', 'not-a-uuid', undefined],
    ])(
      'having %s',
      (_: string, idFixture: string, expected: string | undefined) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = storeEntityRefService.normalizeId(idFixture);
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
          result = storeEntityRefService.normalizeIds([
            STORE_ID_FIXTURE.toUpperCase(),
            'not-a-uuid',
            OTHER_STORE_ID_FIXTURE,
            STORE_ID_FIXTURE,
          ]);
        });

        it('should return each well-formed id once, in lowercase, in order', () => {
          expect(result).toStrictEqual([
            STORE_ID_FIXTURE,
            OTHER_STORE_ID_FIXTURE,
          ]);
        });
      });
    });
  });
});
