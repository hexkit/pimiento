import { beforeAll, describe, expect, it } from 'vitest';

import { type Truth } from '../models/Truth.js';
import { areAllTrue } from './areAllTrue.js';

const FALSE_FIXTURE: Truth<string> = { holds: false, isDecided: true };
const TRUE_FIXTURE: Truth<string> = { holds: true, isDecided: true };
const UNDECIDED_FIXTURE: Truth<string> = {
  isDecided: false,
  missing: ['city'],
};

describe(areAllTrue, () => {
  describe.each<[string, Truth<string>[], Truth<string>]>([
    ['nothing', [], TRUE_FIXTURE],
    ['only truths that hold', [TRUE_FIXTURE, TRUE_FIXTURE], TRUE_FIXTURE],
    [
      'one that does not hold and an undecided one',
      [UNDECIDED_FIXTURE, FALSE_FIXTURE],
      FALSE_FIXTURE,
    ],
    [
      'one that holds and an undecided one',
      [TRUE_FIXTURE, UNDECIDED_FIXTURE],
      UNDECIDED_FIXTURE,
    ],
  ])(
    'having %s',
    (_: string, truthsFixture: Truth<string>[], expected: Truth<string>) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = areAllTrue(truthsFixture);
        });

        it('should return the expected truth', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
