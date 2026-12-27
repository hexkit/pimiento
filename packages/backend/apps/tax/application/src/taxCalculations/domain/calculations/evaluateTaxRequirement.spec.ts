import { beforeAll, describe, expect, it } from 'vitest';

import { type Truth } from '../../../truths/domain/models/Truth.js';
import { buildTaxLineFixture } from '../fixtures/buildTaxLineFixture.js';
import { TaxableOrderFixtures } from '../fixtures/TaxableOrderFixtures.js';
import { TaxScheduleFixtures } from '../fixtures/TaxScheduleFixtures.js';
import { type TaxAssumption } from '../models/TaxAssumption.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxRequirementAnswer } from '../models/TaxRequirementAnswer.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';
import { type UnknownTaxRequirement } from '../models/UnknownTaxRequirement.js';
import { buildTaxCalculationContext } from './buildTaxCalculationContext.js';
import { evaluateTaxRequirement } from './evaluateTaxRequirement.js';

const LINE_REQUIREMENT_FIXTURE: UnknownTaxRequirement = {
  lineId: 'item',
  taxRequirementId: 'recognition',
  type: UnknownTaxFactType.requirement,
};

function buildContext(
  requirementAnswers: readonly TaxRequirementAnswer[],
  assumptions: readonly TaxAssumption[] = [],
): TaxCalculationContext {
  return {
    ...buildTaxCalculationContext(
      { ...TaxableOrderFixtures.any, requirementAnswers },
      TaxScheduleFixtures.withSpainAndFrance,
    ),
    assumptions,
  };
}

describe(evaluateTaxRequirement, () => {
  describe.each<[string, string, TaxCalculationContext, Truth<UnknownTaxFact>]>(
    [
      [
        'an answer for the line',
        'recognition',
        buildContext([
          { isMet: false, lineIds: ['other'], taxRequirementId: 'recognition' },
          { isMet: true, lineIds: ['item'], taxRequirementId: 'recognition' },
        ]),
        { holds: true, isDecided: true },
      ],
      [
        'an answer for every line',
        'recognition',
        buildContext([
          { isMet: false, lineIds: [], taxRequirementId: 'recognition' },
        ]),
        { holds: false, isDecided: true },
      ],
      [
        'an assumption about the line',
        'recognition',
        buildContext([], [{ ...LINE_REQUIREMENT_FIXTURE, isMet: true }]),
        { holds: true, isDecided: true },
      ],
      [
        'an assumption about another line',
        'recognition',
        buildContext(
          [],
          [{ ...LINE_REQUIREMENT_FIXTURE, isMet: true, lineId: 'other' }],
        ),
        { isDecided: false, missing: [LINE_REQUIREMENT_FIXTURE] },
      ],
      [
        'a tax requirement of the order without an answer',
        'vat number',
        buildContext([]),
        {
          isDecided: false,
          missing: [
            {
              lineId: null,
              taxRequirementId: 'vat number',
              type: UnknownTaxFactType.requirement,
            },
          ],
        },
      ],
    ],
  )(
    'having %s',
    (
      _: string,
      taxRequirementIdFixture: string,
      contextFixture: TaxCalculationContext,
      expected: Truth<UnknownTaxFact>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = evaluateTaxRequirement(
            taxRequirementIdFixture,
            buildTaxLineFixture(),
            contextFixture,
          );
        });

        it('should return whether it is met, or that it is unknown', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
