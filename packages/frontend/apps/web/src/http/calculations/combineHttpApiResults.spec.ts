import { beforeAll, describe, expect, it } from 'vitest';

import {
  type HttpApiFailure,
  type HttpApiResult,
  type HttpApiSuccess,
} from '../models/HttpApiResult.ts';
import { combineHttpApiResults } from './combineHttpApiResults.ts';

describe(combineHttpApiResults, () => {
  describe('having successes only', () => {
    let resultsFixture: [HttpApiSuccess<string>, HttpApiSuccess<number>];

    beforeAll(() => {
      resultsFixture = [
        { isSuccess: true, value: 'first' },
        { isSuccess: true, value: 2 },
      ];
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = combineHttpApiResults<[string, number]>(resultsFixture);
      });

      it('should return a success with the values in order', () => {
        const expected: HttpApiResult<[string, number]> = {
          isSuccess: true,
          value: ['first', 2],
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having failures among successes', () => {
    let firstFailureFixture: HttpApiFailure;
    let resultsFixture: [
      HttpApiSuccess<string>,
      HttpApiFailure,
      HttpApiFailure,
    ];

    beforeAll(() => {
      firstFailureFixture = { code: 'store-not-found', isSuccess: false };
      resultsFixture = [
        { isSuccess: true, value: 'first' },
        firstFailureFixture,
        { code: 'unreachable', isSuccess: false },
      ];
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result =
          combineHttpApiResults<[string, number, boolean]>(resultsFixture);
      });

      it('should return the first failure', () => {
        expect(result).toBe(firstFailureFixture);
      });
    });
  });
});
