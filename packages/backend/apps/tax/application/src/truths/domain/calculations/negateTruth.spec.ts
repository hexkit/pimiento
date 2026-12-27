import { beforeAll, describe, expect, it } from 'vitest';

import { type Truth } from '../models/Truth.js';
import { negateTruth } from './negateTruth.js';

describe(negateTruth, () => {
  describe.each<[string, Truth<string>, Truth<string>]>([
    [
      'a truth that holds',
      { holds: true, isDecided: true },
      { holds: false, isDecided: true },
    ],
    [
      'a truth that does not hold',
      { holds: false, isDecided: true },
      { holds: true, isDecided: true },
    ],
    [
      'an undecided truth',
      { isDecided: false, missing: ['city'] },
      { isDecided: false, missing: ['city'] },
    ],
  ])(
    'having %s',
    (_: string, truthFixture: Truth<string>, expected: Truth<string>) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = negateTruth(truthFixture);
        });

        it('should return the expected truth', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
