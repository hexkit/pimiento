import { beforeAll, describe, expect, it } from 'vitest';

import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeTaxFormFailure } from './describeTaxFormFailure.ts';

describe(describeTaxFormFailure, () => {
  describe.each<[string, HttpApiFailureCode, string]>([
    ['an invalid request', 'invalid-request', 'Use a name.'],
    [
      'another failure',
      'tax-zone-in-use',
      'A tax or a condition uses that tax zone, so it cannot be deleted. Change it first.',
    ],
  ])(
    'having %s',
    (_: string, inputFixture: HttpApiFailureCode, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeTaxFormFailure(inputFixture, 'Use a name.');
        });

        it('should return the message', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
