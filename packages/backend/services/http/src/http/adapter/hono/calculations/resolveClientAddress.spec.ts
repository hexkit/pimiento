import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { resolveClientAddress } from './resolveClientAddress.js';

const CONNECTION_ADDRESS: string = '10.0.0.2';
const FORWARDED_FOR: string = '198.51.100.9, 198.51.100.1';

describe(resolveClientAddress, () => {
  describe.each<[string, string | undefined, number, string]>([
    [
      'no trusted proxy hops and a forwarded chain',
      FORWARDED_FOR,
      0,
      CONNECTION_ADDRESS,
    ],
    [
      'one trusted proxy hop and a forwarded chain',
      FORWARDED_FOR,
      1,
      '198.51.100.1',
    ],
    [
      'two trusted proxy hops and a forwarded chain',
      FORWARDED_FOR,
      2,
      '198.51.100.9',
    ],
    [
      'more trusted proxy hops than the forwarded chain length',
      FORWARDED_FOR,
      5,
      '198.51.100.9',
    ],
    [
      'one trusted proxy hop and no forwarded chain',
      undefined,
      1,
      CONNECTION_ADDRESS,
    ],
    [
      'one trusted proxy hop and a forwarded chain with empty entries',
      ' , 198.51.100.9,  ,198.51.100.1 , ',
      1,
      '198.51.100.1',
    ],
    [
      'two trusted proxy hops and a forwarded chain with empty entries',
      ' , 198.51.100.9,  ,198.51.100.1 , ',
      2,
      '198.51.100.9',
    ],
    [
      'one trusted proxy hop and a forwarded chain of only empty entries',
      ' , ,',
      1,
      CONNECTION_ADDRESS,
    ],
  ])(
    'having %s',
    (
      _: string,
      forwardedForFixture: string | undefined,
      trustProxyHopsFixture: number,
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = resolveClientAddress(
            CONNECTION_ADDRESS,
            forwardedForFixture,
            trustProxyHopsFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the client address', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
