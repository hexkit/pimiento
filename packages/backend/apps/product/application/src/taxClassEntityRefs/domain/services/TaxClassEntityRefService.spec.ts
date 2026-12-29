import { beforeAll, describe, expect, it } from 'vitest';

import { TaxClassEntityRefService } from './TaxClassEntityRefService.js';

const TAX_CLASS_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const OTHER_TAX_CLASS_ID_FIXTURE: string =
  'd7c3a1f4-58e2-4b6a-9c0d-1e2f3a4b5c6d';

describe(TaxClassEntityRefService, () => {
  let taxClassEntityRefService: TaxClassEntityRefService;

  beforeAll(() => {
    taxClassEntityRefService = new TaxClassEntityRefService();
  });

  describe('.normalizeId', () => {
    describe.each<[string, string, string | undefined]>([
      ['a lowercase UUID', TAX_CLASS_ID_FIXTURE, TAX_CLASS_ID_FIXTURE],
      [
        'an uppercase UUID',
        TAX_CLASS_ID_FIXTURE.toUpperCase(),
        TAX_CLASS_ID_FIXTURE,
      ],
      [
        'a UUID without hyphens',
        TAX_CLASS_ID_FIXTURE.replaceAll('-', ''),
        undefined,
      ],
      ['a malformed id', 'not-a-uuid', undefined],
    ])(
      'having %s',
      (_: string, idFixture: string, expected: string | undefined) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = taxClassEntityRefService.normalizeId(idFixture);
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
          result = taxClassEntityRefService.normalizeIds([
            TAX_CLASS_ID_FIXTURE.toUpperCase(),
            'not-a-uuid',
            OTHER_TAX_CLASS_ID_FIXTURE,
            TAX_CLASS_ID_FIXTURE,
          ]);
        });

        it('should return each well-formed id once, in lowercase, in order', () => {
          expect(result).toStrictEqual([
            TAX_CLASS_ID_FIXTURE,
            OTHER_TAX_CLASS_ID_FIXTURE,
          ]);
        });
      });
    });
  });
});
