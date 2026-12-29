import { beforeAll, describe, expect, it } from 'vitest';

import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeTaxAdministrationFailure } from './describeTaxAdministrationFailure.ts';

describe(describeTaxAdministrationFailure, () => {
  describe.each<[HttpApiFailureCode, string]>([
    [
      'forbidden',
      'Only admins and managers of this store can manage its taxes.',
    ],
    ['invalid-request', 'Use a name of 1 to 128 characters.'],
    ['store-not-found', 'That store no longer exists.'],
    [
      'tax-class-in-use',
      'A tax rule still uses that tax class, so it cannot be deleted. Change that tax rule first.',
    ],
    [
      'tax-class-name-already-used',
      'This store already has a tax class with that name.',
    ],
    [
      'tax-class-not-found',
      'That tax class no longer exists. Reload the page to see the current ones.',
    ],
    [
      'tax-in-use',
      'Another tax has a relation with that tax, so it cannot be deleted. Remove that relation first.',
    ],
    [
      'tax-not-found',
      'That tax no longer exists. Reload the page to see the current ones.',
    ],
    [
      'tax-relation-cycle',
      'These relations go round in a circle: this tax would depend on itself. Remove one of them.',
    ],
    [
      'tax-requirement-in-use',
      'A tax rule still uses that tax requirement, so it cannot be deleted. Change that tax rule first.',
    ],
    [
      'tax-requirement-not-found',
      'That tax requirement no longer exists. Reload the page to see the current ones.',
    ],
    [
      'tax-rule-not-found',
      'That tax rule no longer exists. Reload the page to see the current ones.',
    ],
    [
      'tax-rule-rank-already-used',
      'Another tax rule of this tax has that rank. Choose a different one.',
    ],
    [
      'tax-zone-in-use',
      'A tax or a condition uses that tax zone, so it cannot be deleted. Change it first.',
    ],
    [
      'tax-zone-not-found',
      'That tax zone no longer exists. Reload the page to see the current ones.',
    ],
    ['service-unavailable', describeHttpApiFailure('service-unavailable')],
  ])(
    'having code "%s"',
    (codeFixture: HttpApiFailureCode, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeTaxAdministrationFailure(codeFixture);
        });

        it('should return the message', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
