import { beforeAll, describe, expect, it } from 'vitest';

import { buildServiceZoneHref } from './buildServiceZoneHref.ts';

describe(buildServiceZoneHref, () => {
  describe.each<[string, string, string, string, string]>([
    [
      'plain identifiers',
      '0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f',
      '1c8e7d2f-9a3b-4f4c-8d6e-2b3c4d5e6f70',
      '2d9f8e3a-0b4c-4a5d-9e7f-3c4d5e6f7081',
      '/admin/stores/0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f/fulfillment-sets/1c8e7d2f-9a3b-4f4c-8d6e-2b3c4d5e6f70/service-zones/2d9f8e3a-0b4c-4a5d-9e7f-3c4d5e6f7081',
    ],
    [
      'identifiers with reserved characters',
      '../users',
      'a/b?c',
      'd#e f',
      '/admin/stores/..%2Fusers/fulfillment-sets/a%2Fb%3Fc/service-zones/d%23e%20f',
    ],
  ])(
    'having %s',
    (
      _: string,
      storeIdFixture: string,
      fulfillmentSetIdFixture: string,
      serviceZoneIdFixture: string,
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildServiceZoneHref(
            storeIdFixture,
            fulfillmentSetIdFixture,
            serviceZoneIdFixture,
          );
        });

        it('should return the service zone path', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
