import { beforeAll, describe, expect, it } from 'vitest';

import { ShippingProfileEntityRefService } from './ShippingProfileEntityRefService.js';

const SHIPPING_PROFILE_ID_FIXTURE: string =
  '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const OTHER_SHIPPING_PROFILE_ID_FIXTURE: string =
  'd7c3a1f4-58e2-4b6a-9c0d-1e2f3a4b5c6d';

describe(ShippingProfileEntityRefService, () => {
  let shippingProfileEntityRefService: ShippingProfileEntityRefService;

  beforeAll(() => {
    shippingProfileEntityRefService = new ShippingProfileEntityRefService();
  });

  describe('.normalizeId', () => {
    describe.each<[string, string, string | undefined]>([
      [
        'a lowercase UUID',
        SHIPPING_PROFILE_ID_FIXTURE,
        SHIPPING_PROFILE_ID_FIXTURE,
      ],
      [
        'an uppercase UUID',
        SHIPPING_PROFILE_ID_FIXTURE.toUpperCase(),
        SHIPPING_PROFILE_ID_FIXTURE,
      ],
      [
        'a UUID without hyphens',
        SHIPPING_PROFILE_ID_FIXTURE.replaceAll('-', ''),
        undefined,
      ],
      ['a malformed id', 'not-a-uuid', undefined],
    ])(
      'having %s',
      (_: string, idFixture: string, expected: string | undefined) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = shippingProfileEntityRefService.normalizeId(idFixture);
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
          result = shippingProfileEntityRefService.normalizeIds([
            SHIPPING_PROFILE_ID_FIXTURE.toUpperCase(),
            'not-a-uuid',
            OTHER_SHIPPING_PROFILE_ID_FIXTURE,
            SHIPPING_PROFILE_ID_FIXTURE,
          ]);
        });

        it('should return each well-formed id once, in lowercase, in order', () => {
          expect(result).toStrictEqual([
            SHIPPING_PROFILE_ID_FIXTURE,
            OTHER_SHIPPING_PROFILE_ID_FIXTURE,
          ]);
        });
      });
    });
  });
});
