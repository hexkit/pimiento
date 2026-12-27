import { beforeAll, describe, expect, it } from 'vitest';

import { TaxableOrderFixtures } from '../../domain/fixtures/TaxableOrderFixtures.js';
import { TaxScheduleFixtures } from '../../domain/fixtures/TaxScheduleFixtures.js';
import { type TaxableDelivery } from '../../domain/models/TaxableDelivery.js';
import { type TaxableOrder } from '../../domain/models/TaxableOrder.js';
import { checkTaxReferences } from './checkTaxReferences.js';

const O: typeof TaxableOrderFixtures = TaxableOrderFixtures;

function getThrown(order: TaxableOrder): unknown {
  try {
    checkTaxReferences(order, TaxScheduleFixtures.withSpainAndFrance);

    return undefined;
  } catch (error: unknown) {
    return error;
  }
}

function buildAnswered(
  taxRequirementId: string,
  lineIds: string[],
): TaxableOrder {
  return {
    ...O.any,
    requirementAnswers: [{ isMet: true, lineIds, taxRequirementId }],
  };
}

describe(checkTaxReferences, () => {
  describe.each<[string, TaxableOrder]>([
    [
      'a tax class of the store',
      O.buildOrder([O.buildItem('item', '1', { taxClassId: 'book' })]),
    ],
    ['no tax class', O.any],
    ['an answer for a line', buildAnswered('recognition', ['item'])],
    ['an answer for the order', buildAnswered('vat number', [])],
  ])('having %s', (_: string, orderFixture: TaxableOrder) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = getThrown(orderFixture);
      });

      it('should not throw', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe.each<[string, TaxableOrder, string]>([
    [
      'an unknown tax class of an item',
      O.buildOrder([O.buildItem('item', '1', { taxClassId: 'unknown' })]),
      'TaxClassNotFoundError',
    ],
    [
      'an unknown tax class of a shipping charge',
      {
        ...O.any,
        deliveries: O.any.deliveries.map(
          (delivery: TaxableDelivery): TaxableDelivery => ({
            ...delivery,
            charges: [O.buildCharge('courier', '1', { taxClassId: 'unknown' })],
          }),
        ),
      },
      'TaxClassNotFoundError',
    ],
    [
      'an unknown tax requirement',
      buildAnswered('unknown', []),
      'TaxRequirementNotFoundError',
    ],
    [
      'an answer for a line about a tax requirement of the order',
      buildAnswered('vat number', ['item']),
      'TaxableOrderInvalidError',
    ],
  ])(
    'having %s',
    (_: string, orderFixture: TaxableOrder, expectedName: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = getThrown(orderFixture);
        });

        it(`should throw a ${expectedName}`, () => {
          expect(result).toMatchObject({ name: expectedName });
        });
      });
    },
  );
});
