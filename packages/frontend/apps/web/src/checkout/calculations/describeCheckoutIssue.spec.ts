import { beforeAll, describe, expect, it } from 'vitest';

import { describeCheckoutIssue } from './describeCheckoutIssue.ts';

describe(describeCheckoutIssue, () => {
  describe.each<[string, string | undefined, string]>([
    ['a subject', 'shirt M', '“shirt M”: This is no longer sold.'],
    ['no subject', undefined, 'This is no longer sold.'],
  ])(
    'having %s',
    (_: string, subjectFixture: string | undefined, expectedResult: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeCheckoutIssue({
            message: 'This is no longer sold.',
            place: 'cart',
            subject: subjectFixture,
          });
        });

        it('should return the sentence', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
