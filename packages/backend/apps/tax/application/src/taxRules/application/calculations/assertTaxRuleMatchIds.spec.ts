import { beforeAll, describe, expect, it } from 'vitest';

import { TaxClassNotFoundError } from '../../../taxClasses/application/models/TaxClassNotFoundError.js';
import { TaxConditionFixtures } from '../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { TaxRequirementNotFoundError } from '../../../taxRequirements/application/models/TaxRequirementNotFoundError.js';
import { TaxZoneNotFoundError } from '../../../taxZones/application/models/TaxZoneNotFoundError.js';
import { type TaxRuleMatch } from '../../domain/models/TaxRuleMatch.js';
import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.js';
import { assertTaxRuleMatchIds } from './assertTaxRuleMatchIds.js';

describe(assertTaxRuleMatchIds, () => {
  describe('having only UUIDs', () => {
    describe('when called', () => {
      it('should not throw', () => {
        expect(() => {
          assertTaxRuleMatchIds(TaxRuleFixtures.any.match);
        }).not.toThrow();
      });
    });
  });

  describe.each<[string, Partial<TaxRuleMatch>, (error: unknown) => boolean]>([
    [
      'a malformed tax class id',
      { taxClassIds: ['not-a-uuid'] },
      TaxClassNotFoundError.is,
    ],
    [
      'a malformed tax requirement id',
      { taxRequirementIds: ['not-a-uuid'] },
      TaxRequirementNotFoundError.is,
    ],
    [
      'a malformed tax zone id',
      {
        conditions: [
          { ...TaxConditionFixtures.withTypePlace, taxZoneIds: ['not-a-uuid'] },
        ],
      },
      TaxZoneNotFoundError.is,
    ],
  ])(
    'having %s',
    (
      _: string,
      matchFixture: Partial<TaxRuleMatch>,
      isExpectedError: (error: unknown) => boolean,
    ) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(() => {
          try {
            assertTaxRuleMatchIds({
              ...TaxRuleFixtures.any.match,
              ...matchFixture,
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw the expected error', () => {
          expect(isExpectedError(thrown)).toBe(true);
        });
      });
    },
  );
});
