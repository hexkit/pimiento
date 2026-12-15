import { beforeAll, describe, expect, it } from 'vitest';

import { resolveShopperAddress } from './resolveShopperAddress.ts';

describe(resolveShopperAddress, () => {
  describe.each<[string, string | null, number, string | undefined]>([
    ['one entry and one hop', '203.0.113.7', 1, '203.0.113.7'],
    [
      'a spoofed entry before the proxy entry and one hop',
      '198.51.100.9, 203.0.113.7',
      1,
      '203.0.113.7',
    ],
    [
      'three entries and two hops',
      '198.51.100.9, 203.0.113.7, 10.0.0.4',
      2,
      '203.0.113.7',
    ],
    ['an IPv6 entry and one hop', '2001:db8::7', 1, '2001:db8::7'],
    ['fewer entries than hops', '203.0.113.7', 2, undefined],
    ['no header', null, 1, undefined],
    ['an entry that is not an IP address', 'unknown', 1, undefined],
  ])(
    'having %s',
    (
      _: string,
      forwardedForFixture: string | null,
      trustProxyHopsFixture: number,
      expected: string | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = resolveShopperAddress(
            forwardedForFixture,
            trustProxyHopsFixture,
          );
        });

        it('should return the shopper address', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
