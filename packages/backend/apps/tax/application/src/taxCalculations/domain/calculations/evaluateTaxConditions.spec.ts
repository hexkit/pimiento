import { beforeAll, describe, expect, it } from 'vitest';

import { TaxConditionFixtures } from '../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { type TaxCondition } from '../../../taxConditions/domain/models/TaxCondition.js';
import { buildTaxLineFixture } from '../fixtures/buildTaxLineFixture.js';
import { TaxableOrderFixtures } from '../fixtures/TaxableOrderFixtures.js';
import { TaxScheduleFixtures } from '../fixtures/TaxScheduleFixtures.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';
import { buildTaxCalculationContext } from './buildTaxCalculationContext.js';
import { evaluateTaxConditions } from './evaluateTaxConditions.js';

const OTHER_CURRENCY_FIXTURE: TaxCondition = {
  ...TaxConditionFixtures.withTypeOrderAmount,
  currencyCode: 'usd',
};
const CONTEXT_FIXTURE: TaxCalculationContext = buildTaxCalculationContext(
  TaxableOrderFixtures.any,
  TaxScheduleFixtures.withSpainAndFrance,
);

describe(evaluateTaxConditions, () => {
  describe('having an amount in another currency and a condition that does not hold', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = evaluateTaxConditions(
          [OTHER_CURRENCY_FIXTURE, TaxConditionFixtures.withTypeBuyerKind],
          buildTaxLineFixture(),
          CONTEXT_FIXTURE,
        );
      });

      it('should not hold, whatever the currency', () => {
        expect(result).toStrictEqual({ holds: false, isDecided: true });
      });
    });
  });

  describe('having an amount in another currency and a condition that holds', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = evaluateTaxConditions(
          [OTHER_CURRENCY_FIXTURE, TaxConditionFixtures.withTypeSupplyKind],
          buildTaxLineFixture(),
          CONTEXT_FIXTURE,
        );
      });

      it('should not decide, and miss the amount in that currency', () => {
        expect(result).toStrictEqual({
          isDecided: false,
          missing: [
            { currencyCode: 'usd', type: UnknownTaxFactType.orderAmount },
          ],
        });
      });
    });
  });

  describe('having no conditions', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = evaluateTaxConditions(
          [],
          buildTaxLineFixture(),
          CONTEXT_FIXTURE,
        );
      });

      it('should hold', () => {
        expect(result).toStrictEqual({ holds: true, isDecided: true });
      });
    });
  });
});
