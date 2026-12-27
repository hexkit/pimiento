import { beforeAll, describe, expect, it } from 'vitest';

import { type Truth } from '../models/Truth.js';
import { isAnyTrue } from './isAnyTrue.js';

const FALSE_FIXTURE: Truth<string> = { holds: false, isDecided: true };
const TRUE_FIXTURE: Truth<string> = { holds: true, isDecided: true };
const UNDECIDED_FIXTURE: Truth<string> = {
  isDecided: false,
  missing: ['city'],
};

describe(isAnyTrue, () => {
  describe.each<[string, Truth<string>[], Truth<string>]>([
    ['nothing', [], FALSE_FIXTURE],
    ['only truths that do not hold', [FALSE_FIXTURE], FALSE_FIXTURE],
    [
      'one that holds and an undecided one',
      [UNDECIDED_FIXTURE, TRUE_FIXTURE],
      TRUE_FIXTURE,
    ],
    [
      'one that does not hold and two undecided ones',
      [
        FALSE_FIXTURE,
        UNDECIDED_FIXTURE,
        { isDecided: false, missing: ['country'] },
      ],
      { isDecided: false, missing: ['city', 'country'] },
    ],
  ])(
    'having %s',
    (_: string, truthsFixture: Truth<string>[], expected: Truth<string>) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isAnyTrue(truthsFixture);
        });

        it('should return the expected truth', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
