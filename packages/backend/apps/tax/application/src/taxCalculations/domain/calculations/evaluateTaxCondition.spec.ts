import { beforeAll, describe, expect, it } from 'vitest';

import { TaxConditionFixtures } from '../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { TaxAttributeSubject } from '../../../taxConditions/domain/models/TaxAttributeSubject.js';
import { type TaxAttributeTest } from '../../../taxConditions/domain/models/TaxAttributeTest.js';
import { TaxAttributeTestType } from '../../../taxConditions/domain/models/TaxAttributeTestType.js';
import { type TaxCondition } from '../../../taxConditions/domain/models/TaxCondition.js';
import { TaxConditionType } from '../../../taxConditions/domain/models/TaxConditionType.js';
import { TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { TaxPlaceLevel } from '../../../taxConditions/domain/models/TaxPlaceLevel.js';
import { TaxSupplyKind } from '../../../taxConditions/domain/models/TaxSupplyKind.js';
import { TaxAddressFixtures } from '../../../taxZones/domain/fixtures/TaxAddressFixtures.js';
import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';
import { TaxAddressField } from '../../../taxZones/domain/models/TaxAddressField.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { buildDecimal } from '../fixtures/buildDecimal.js';
import { buildTaxLineFixture } from '../fixtures/buildTaxLineFixture.js';
import { TaxableOrderFixtures } from '../fixtures/TaxableOrderFixtures.js';
import { TaxScheduleFixtures } from '../fixtures/TaxScheduleFixtures.js';
import { TaxableOrderInvalidError } from '../models/TaxableOrderInvalidError.js';
import { type TaxAttributeValue } from '../models/TaxAttributeValue.js';
import { TaxAttributeValueType } from '../models/TaxAttributeValueType.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';
import { buildTaxCalculationContext } from './buildTaxCalculationContext.js';
import { evaluateTaxCondition } from './evaluateTaxCondition.js';

const HOLDS: Truth<UnknownTaxFact> = { holds: true, isDecided: true };
const FAILS: Truth<UnknownTaxFact> = { holds: false, isDecided: true };
const EMPTY: TaxAddress = TaxAddressFixtures.empty;

const CONTEXT_FIXTURE: TaxCalculationContext = buildTaxCalculationContext(
  {
    ...TaxableOrderFixtures.any,
    buyer: {
      ...TaxableOrderFixtures.any.buyer,
      attributes: new Map([
        ['scheme', { type: TaxAttributeValueType.text, value: 'recargo' }],
      ]),
    },
  },
  TaxScheduleFixtures.withSpainAndFrance,
);

function buildLineBetween(
  origin: Partial<TaxAddress>,
  destination: Partial<TaxAddress>,
): TaxLine {
  const line: TaxLine = buildTaxLineFixture();

  return {
    ...line,
    addressByPlace: {
      ...line.addressByPlace,
      [TaxPlace.destination]: { ...EMPTY, ...destination },
      [TaxPlace.origin]: { ...EMPTY, ...origin },
    },
  };
}

function buildLineWithAttribute(value: TaxAttributeValue): TaxLine {
  return buildTaxLineFixture({ attributes: new Map([['key', value]]) });
}

function buildAttributeCondition(test: TaxAttributeTest): TaxCondition {
  return {
    key: 'key',
    subject: TaxAttributeSubject.line,
    test,
    type: TaxConditionType.attribute,
  };
}

function buildPlaceCondition(
  taxZoneIds: string[],
  isNegated: boolean,
): TaxCondition {
  return {
    isNegated,
    place: TaxPlace.destination,
    taxZoneIds,
    type: TaxConditionType.place,
  };
}

function buildMissingAddressField(
  field: TaxAddressField,
  ...places: TaxPlace[]
): Truth<UnknownTaxFact> {
  return {
    isDecided: false,
    missing: places.map((place: TaxPlace): UnknownTaxFact => ({
      field,
      place,
      type: UnknownTaxFactType.addressField,
    })),
  };
}

const FLAG_TEST: TaxAttributeTest = {
  flag: true,
  type: TaxAttributeTestType.flag,
};
const NUMBER_TEST: TaxAttributeTest = {
  range: { from: buildDecimal('10'), to: null },
  type: TaxAttributeTestType.number,
};
const TEXT_TEST: TaxAttributeTest = {
  isNegated: false,
  type: TaxAttributeTestType.text,
  values: ['a', 'b'],
};
const SAME_COUNTRY: TaxCondition = {
  ...TaxConditionFixtures.withTypeSamePlace,
  level: TaxPlaceLevel.country,
};
const SAME_PROVINCE: TaxCondition = TaxConditionFixtures.withTypeSamePlace;

describe(evaluateTaxCondition, () => {
  describe.each<[string, TaxCondition, TaxLine, Truth<UnknownTaxFact>]>([
    [
      'a flag that is set',
      buildAttributeCondition(FLAG_TEST),
      buildLineWithAttribute({ type: TaxAttributeValueType.flag, value: true }),
      HOLDS,
    ],
    [
      'a flag that is not set',
      buildAttributeCondition(FLAG_TEST),
      buildLineWithAttribute({
        type: TaxAttributeValueType.flag,
        value: false,
      }),
      FAILS,
    ],
    [
      'a number in the range',
      buildAttributeCondition(NUMBER_TEST),
      buildLineWithAttribute({
        type: TaxAttributeValueType.number,
        value: buildDecimal('10'),
      }),
      HOLDS,
    ],
    [
      'a number outside the range',
      buildAttributeCondition(NUMBER_TEST),
      buildLineWithAttribute({
        type: TaxAttributeValueType.number,
        value: buildDecimal('9.99'),
      }),
      FAILS,
    ],
    [
      'a text in the list',
      buildAttributeCondition(TEXT_TEST),
      buildLineWithAttribute({ type: TaxAttributeValueType.text, value: 'b' }),
      HOLDS,
    ],
    [
      'a text in a negated list',
      buildAttributeCondition({ ...TEXT_TEST, isNegated: true }),
      buildLineWithAttribute({ type: TaxAttributeValueType.text, value: 'b' }),
      FAILS,
    ],
    [
      'an unknown attribute of the line',
      buildAttributeCondition(FLAG_TEST),
      buildTaxLineFixture(),
      {
        isDecided: false,
        missing: [
          {
            key: 'key',
            lineId: 'item',
            subject: TaxAttributeSubject.line,
            type: UnknownTaxFactType.attribute,
          },
        ],
      },
    ],
    [
      'an unknown attribute of the buyer',
      {
        key: 'other',
        subject: TaxAttributeSubject.buyer,
        test: FLAG_TEST,
        type: TaxConditionType.attribute,
      },
      buildTaxLineFixture(),
      {
        isDecided: false,
        missing: [
          {
            key: 'other',
            lineId: null,
            subject: TaxAttributeSubject.buyer,
            type: UnknownTaxFactType.attribute,
          },
        ],
      },
    ],
    [
      'a text of the buyer in the list',
      {
        key: 'scheme',
        subject: TaxAttributeSubject.buyer,
        test: { ...TEXT_TEST, values: ['recargo'] },
        type: TaxConditionType.attribute,
      },
      buildTaxLineFixture(),
      HOLDS,
    ],
    [
      'an attribute that must be present and is not',
      TaxConditionFixtures.withTypeAttribute,
      buildTaxLineFixture(),
      FAILS,
    ],
    [
      'an attribute that must be absent and is',
      buildAttributeCondition({
        isPresent: false,
        type: TaxAttributeTestType.presence,
      }),
      buildTaxLineFixture(),
      HOLDS,
    ],
    [
      'another kind of buyer',
      TaxConditionFixtures.withTypeBuyerKind,
      buildTaxLineFixture(),
      FAILS,
    ],
    [
      'an order amount in the range',
      TaxConditionFixtures.withTypeOrderAmount,
      buildTaxLineFixture(),
      HOLDS,
    ],
    [
      'a destination in one of the tax zones',
      buildPlaceCondition(['france', 'spain'], false),
      buildTaxLineFixture(),
      HOLDS,
    ],
    [
      'a destination outside negated tax zones',
      buildPlaceCondition(['france'], true),
      buildTaxLineFixture(),
      HOLDS,
    ],
    [
      'a destination that a tax zone cannot decide',
      buildPlaceCondition(['spain'], true),
      buildLineBetween({}, { countryCode: 'ES' }),
      buildMissingAddressField(
        TaxAddressField.provinceCode,
        TaxPlace.destination,
      ),
    ],
    [
      'the same country',
      SAME_COUNTRY,
      buildLineBetween({ countryCode: 'ES' }, { countryCode: 'ES' }),
      HOLDS,
    ],
    [
      'unknown countries',
      SAME_COUNTRY,
      buildLineBetween({}, {}),
      buildMissingAddressField(
        TaxAddressField.countryCode,
        TaxPlace.origin,
        TaxPlace.destination,
      ),
    ],
    [
      'the same province',
      SAME_PROVINCE,
      buildLineBetween(
        { countryCode: 'ES', provinceCode: 'M' },
        { countryCode: 'ES', provinceCode: 'M' },
      ),
      HOLDS,
    ],
    [
      'a region and one of its provinces',
      SAME_PROVINCE,
      buildLineBetween(
        { countryCode: 'ES', provinceCode: 'MD' },
        { countryCode: 'ES', provinceCode: 'M' },
      ),
      HOLDS,
    ],
    [
      'a province and its region',
      SAME_PROVINCE,
      buildLineBetween(
        { countryCode: 'ES', provinceCode: 'TF' },
        { countryCode: 'ES', provinceCode: 'CN' },
      ),
      HOLDS,
    ],
    [
      'two provinces of one region',
      SAME_PROVINCE,
      buildLineBetween(
        { countryCode: 'ES', provinceCode: 'TF' },
        { countryCode: 'ES', provinceCode: 'GC' },
      ),
      FAILS,
    ],
    [
      'the same province code in two countries',
      SAME_PROVINCE,
      buildLineBetween(
        { countryCode: 'ES', provinceCode: 'CA' },
        { countryCode: 'US', provinceCode: 'CA' },
      ),
      FAILS,
    ],
    [
      'the same country without provinces',
      SAME_PROVINCE,
      buildLineBetween({ countryCode: 'PR' }, { countryCode: 'PR' }),
      HOLDS,
    ],
    [
      'two countries without provinces',
      SAME_PROVINCE,
      buildLineBetween({ countryCode: 'PR' }, { countryCode: 'HK' }),
      FAILS,
    ],
    [
      'an unknown province in the same country',
      SAME_PROVINCE,
      buildLineBetween(
        { countryCode: 'ES', provinceCode: 'M' },
        { countryCode: 'ES' },
      ),
      buildMissingAddressField(
        TaxAddressField.provinceCode,
        TaxPlace.destination,
      ),
    ],
    [
      'unknown provinces in two countries',
      { ...TaxConditionFixtures.withTypeSamePlace, isNegated: true },
      buildLineBetween({ countryCode: 'ES' }, { countryCode: 'US' }),
      HOLDS,
    ],
    [
      'another kind of supply',
      TaxConditionFixtures.withTypeSupplyKind,
      buildTaxLineFixture({ supplyKind: TaxSupplyKind.remote }),
      FAILS,
    ],
  ])(
    'having %s',
    (
      _: string,
      conditionFixture: TaxCondition,
      lineFixture: TaxLine,
      expected: Truth<UnknownTaxFact>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = evaluateTaxCondition(
            conditionFixture,
            lineFixture,
            CONTEXT_FIXTURE,
          );
        });

        it('should return whether it holds, or what decides it', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );

  describe('having an attribute of another type than its test', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          evaluateTaxCondition(
            buildAttributeCondition(NUMBER_TEST),
            buildLineWithAttribute({
              type: TaxAttributeValueType.text,
              value: '10',
            }),
            CONTEXT_FIXTURE,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw a TaxableOrderInvalidError', () => {
        expect(TaxableOrderInvalidError.is(thrown)).toBe(true);
      });
    });
  });
});
