import { beforeAll, describe, expect, it } from 'vitest';

import { TaxAttributeSubject } from '../../../taxConditions/domain/models/TaxAttributeSubject.js';
import { TaxBuyerKind } from '../../../taxConditions/domain/models/TaxBuyerKind.js';
import { type TaxAssumption } from '../models/TaxAssumption.js';
import { TaxCurrencyMismatchError } from '../models/TaxCurrencyMismatchError.js';
import { type TaxExploration } from '../models/TaxExploration.js';
import { type TaxQuestion } from '../models/TaxQuestion.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { UnknownTaxFactsError } from '../models/UnknownTaxFactsError.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';
import { type UnknownTaxRequirement } from '../models/UnknownTaxRequirement.js';
import { exploreTaxAssumptions } from './exploreTaxAssumptions.js';

const BUYER_KIND_FIXTURE: TaxQuestion = { type: UnknownTaxFactType.buyerKind };
const ATTRIBUTE_FIXTURE: UnknownTaxFact = {
  key: 'litres',
  lineId: 'item',
  subject: TaxAttributeSubject.line,
  type: UnknownTaxFactType.attribute,
};

const ORDER_AMOUNT_FIXTURE: UnknownTaxFact = {
  currencyCode: 'usd',
  type: UnknownTaxFactType.orderAmount,
};

function buildRequirement(taxRequirementId: string): UnknownTaxRequirement {
  return {
    lineId: null,
    taxRequirementId,
    type: UnknownTaxFactType.requirement,
  };
}

function isMet(
  taxRequirementId: string,
  assumptions: readonly TaxAssumption[],
): boolean {
  const assumption: TaxAssumption | undefined = assumptions.find(
    (known: TaxAssumption): boolean =>
      known.type === UnknownTaxFactType.requirement &&
      known.taxRequirementId === taxRequirementId,
  );

  if (assumption?.type !== UnknownTaxFactType.requirement) {
    throw new UnknownTaxFactsError([buildRequirement(taxRequirementId)]);
  }

  return assumption.isMet;
}

function getBuyerKind(assumptions: readonly TaxAssumption[]): TaxBuyerKind {
  const assumption: TaxAssumption | undefined = assumptions.find(
    ({ type }: TaxAssumption): boolean => type === UnknownTaxFactType.buyerKind,
  );

  if (assumption?.type !== UnknownTaxFactType.buyerKind) {
    throw new UnknownTaxFactsError([BUYER_KIND_FIXTURE]);
  }

  return assumption.buyerKind;
}

function countMet(
  requirements: number,
  assumptions: readonly TaxAssumption[],
): string {
  return Array.from({ length: requirements }, (_: unknown, index: number) =>
    String(isMet(String(index), assumptions)),
  ).join();
}

function evaluateBusiness(assumptions: readonly TaxAssumption[]): string {
  return getBuyerKind(assumptions) === TaxBuyerKind.business &&
    isMet('number', assumptions)
    ? 'untaxed'
    : 'taxed';
}

function evaluateBusinessAttribute(
  assumptions: readonly TaxAssumption[],
): string {
  if (getBuyerKind(assumptions) === TaxBuyerKind.business) {
    throw new UnknownTaxFactsError([ATTRIBUTE_FIXTURE, ATTRIBUTE_FIXTURE]);
  }

  return 'value';
}

function explore(
  evaluate: (assumptions: readonly TaxAssumption[]) => string,
): TaxExploration<string> {
  return exploreTaxAssumptions([], evaluate, String);
}

describe(exploreTaxAssumptions, () => {
  describe('having nothing unknown', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = explore((): string => 'value');
      });

      it('should return one branch without assumptions', () => {
        expect(result).toStrictEqual({
          branches: [{ assumptions: [], value: 'value' }],
          isAnswered: true,
        });
      });
    });
  });

  describe('having an unknown buyer and a tax requirement for a business', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = explore((assumptions: readonly TaxAssumption[]): string =>
          evaluateBusiness(assumptions),
        );
      });

      it('should return a branch for each case', () => {
        expect(result).toStrictEqual({
          branches: [
            {
              assumptions: [
                {
                  buyerKind: TaxBuyerKind.consumer,
                  type: UnknownTaxFactType.buyerKind,
                },
              ],
              value: 'taxed',
            },
            {
              assumptions: [
                {
                  buyerKind: TaxBuyerKind.business,
                  type: UnknownTaxFactType.buyerKind,
                },
                { ...buildRequirement('number'), isMet: true },
              ],
              value: 'untaxed',
            },
            {
              assumptions: [
                {
                  buyerKind: TaxBuyerKind.business,
                  type: UnknownTaxFactType.buyerKind,
                },
                { ...buildRequirement('number'), isMet: false },
              ],
              value: 'taxed',
            },
          ],
          isAnswered: true,
        });
      });
    });
  });

  describe('having only an amount in another currency unknown', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          explore((): string => {
            throw new UnknownTaxFactsError([ORDER_AMOUNT_FIXTURE]);
          });
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw a TaxCurrencyMismatchError', () => {
        expect(TaxCurrencyMismatchError.is(thrown)).toBe(true);
      });
    });
  });

  describe('having an amount in another currency and an attribute unknown', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = explore((): string => {
          throw new UnknownTaxFactsError([
            ORDER_AMOUNT_FIXTURE,
            ATTRIBUTE_FIXTURE,
          ]);
        });
      });

      it('should return the attribute as missing', () => {
        expect(result).toStrictEqual({
          isAnswered: false,
          missingInputs: [ATTRIBUTE_FIXTURE],
        });
      });
    });
  });

  describe('having an answer that leads to an amount in another currency', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = explore((assumptions: readonly TaxAssumption[]): string => {
          if (getBuyerKind(assumptions) === TaxBuyerKind.business) {
            throw new UnknownTaxFactsError([ORDER_AMOUNT_FIXTURE]);
          }

          return 'value';
        });
      });

      it('should return the question as missing', () => {
        expect(result).toStrictEqual({
          isAnswered: false,
          missingInputs: [BUYER_KIND_FIXTURE],
        });
      });
    });
  });

  describe('having only answers that lead to an amount in another currency', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          explore((assumptions: readonly TaxAssumption[]): string => {
            getBuyerKind(assumptions);

            throw new TaxCurrencyMismatchError();
          });
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw a TaxCurrencyMismatchError', () => {
        expect(TaxCurrencyMismatchError.is(thrown)).toBe(true);
      });
    });
  });

  describe('having answers that change nothing', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = explore((assumptions: readonly TaxAssumption[]): string => {
          getBuyerKind(assumptions);

          return 'value';
        });
      });

      it('should merge them', () => {
        expect(result).toStrictEqual({
          branches: [{ assumptions: [], value: 'value' }],
          isAnswered: true,
        });
      });
    });
  });

  describe('having an attribute that is missing for one answer', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = explore((assumptions: readonly TaxAssumption[]): string => {
          return evaluateBusinessAttribute(assumptions);
        });
      });

      it('should ask for it once', () => {
        expect(result).toStrictEqual({
          isAnswered: false,
          missingInputs: [ATTRIBUTE_FIXTURE],
        });
      });
    });
  });

  describe('having five tax requirements that change the value', () => {
    describe('when called', () => {
      let result: TaxExploration<string>;

      beforeAll(() => {
        result = explore((assumptions: readonly TaxAssumption[]): string =>
          countMet(5, assumptions),
        );
      });

      it('should return 32 branches', () => {
        expect(result).toMatchObject({
          branches: { length: 32 },
          isAnswered: true,
        });
      });
    });
  });

  describe('having six tax requirements that change the value', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = explore((assumptions: readonly TaxAssumption[]): string =>
          countMet(6, assumptions),
        );
      });

      it('should ask for one of them', () => {
        expect(result).toStrictEqual({
          isAnswered: false,
          missingInputs: [buildRequirement('0')],
        });
      });
    });
  });

  describe('having many tax requirements that change nothing', () => {
    describe('when called', () => {
      let evaluations: number;
      let result: unknown;

      beforeAll(() => {
        evaluations = 0;
        result = explore((assumptions: readonly TaxAssumption[]): string => {
          evaluations++;
          countMet(20, assumptions);

          return 'value';
        });
      });

      it('should stop evaluating and ask for one of them', () => {
        expect(result).toStrictEqual({
          isAnswered: false,
          missingInputs: [buildRequirement('0')],
        });
        expect(evaluations).toBeLessThan(1100);
      });
    });
  });

  describe('having another error', () => {
    describe('when called', () => {
      let errorFixture: Error;
      let result: unknown;

      beforeAll(() => {
        errorFixture = new Error('error fixture');

        try {
          explore((): string => {
            throw errorFixture;
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw it', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });
});
