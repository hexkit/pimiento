import { beforeAll, describe, expect, it } from 'vitest';

import {
  type CalculateTaxesResponse,
  type MissingTaxInput,
  TaxAttributeSubject,
  TaxPlace,
} from '@pimiento/backend-tax-grpc';

import { type TaxCalculation } from '../../../domain/models/TaxCalculation.js';
import { TaxCalculationType } from '../../../domain/models/TaxCalculationType.js';
import { CalculateTaxesResponseFixtures } from '../fixtures/CalculateTaxesResponseFixtures.js';
import { buildTaxCalculation } from './buildTaxCalculation.js';
import { buildTaxLines } from './buildTaxLines.js';

const ADDRESS_INCOMPLETE: TaxCalculation = {
  type: TaxCalculationType.addressIncomplete,
};
const UNKNOWN: TaxCalculation = { type: TaxCalculationType.unknown };

function buildMissingFields(...places: TaxPlace[]): CalculateTaxesResponse {
  return CalculateTaxesResponseFixtures.withMissingInputs(
    places.map((place: TaxPlace): MissingTaxInput =>
      CalculateTaxesResponseFixtures.buildMissingAddressField(place),
    ),
  );
}

function buildMissingAttribute(
  ...others: MissingTaxInput[]
): CalculateTaxesResponse {
  return CalculateTaxesResponseFixtures.withMissingInputs([
    ...others,
    {
      input: {
        $case: 'attribute',
        attribute: {
          key: 'alcohol',
          lineId: 'item',
          subject: TaxAttributeSubject.TAX_ATTRIBUTE_SUBJECT_LINE,
        },
      },
    },
  ]);
}

describe(buildTaxCalculation, () => {
  describe.each<[string, CalculateTaxesResponse, TaxCalculation]>([
    [
      'totals',
      CalculateTaxesResponseFixtures.any,
      {
        taxLines: buildTaxLines(CalculateTaxesResponseFixtures.any.lines),
        total: { decimals: 2, value: 2595n },
        type: TaxCalculationType.calculated,
      },
    ],
    [
      'a missing field of the destination',
      buildMissingFields(TaxPlace.TAX_PLACE_DESTINATION),
      ADDRESS_INCOMPLETE,
    ],
    [
      'a missing field of the buyer',
      buildMissingFields(TaxPlace.TAX_PLACE_BUYER),
      ADDRESS_INCOMPLETE,
    ],
    [
      'a missing field of the origin',
      buildMissingFields(TaxPlace.TAX_PLACE_ORIGIN),
      UNKNOWN,
    ],
    [
      'a missing field of the seller',
      buildMissingFields(TaxPlace.TAX_PLACE_SELLER),
      UNKNOWN,
    ],
    [
      'missing fields of the destination and of the origin',
      buildMissingFields(
        TaxPlace.TAX_PLACE_DESTINATION,
        TaxPlace.TAX_PLACE_ORIGIN,
      ),
      UNKNOWN,
    ],
    ['a missing attribute', buildMissingAttribute(), UNKNOWN],
    [
      'a missing field of the destination and a missing attribute',
      buildMissingAttribute(
        CalculateTaxesResponseFixtures.buildMissingAddressField(
          TaxPlace.TAX_PLACE_DESTINATION,
        ),
      ),
      UNKNOWN,
    ],
    [
      'a line with two options',
      CalculateTaxesResponseFixtures.withTaxRequirements('requirement'),
      UNKNOWN,
    ],
    [
      'a line with two options and a missing field of the destination',
      {
        ...buildMissingFields(TaxPlace.TAX_PLACE_DESTINATION),
        lines: [
          ...buildMissingFields(TaxPlace.TAX_PLACE_DESTINATION).lines,
          ...CalculateTaxesResponseFixtures.withTaxRequirements('requirement')
            .lines,
        ],
      },
      UNKNOWN,
    ],
  ])(
    'having %s',
    (
      _: string,
      responseFixture: CalculateTaxesResponse,
      expected: TaxCalculation,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildTaxCalculation(responseFixture);
        });

        it('should return the expected calculation', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
