import {
  hasIso3166Subdivisions,
  listIso3166SubdivisionLineage,
} from '@pimiento/backend-iso-3166';

import { type TaxAttributeCondition } from '../../../taxConditions/domain/models/TaxAttributeCondition.js';
import { TaxAttributeSubject } from '../../../taxConditions/domain/models/TaxAttributeSubject.js';
import { type TaxAttributeTest } from '../../../taxConditions/domain/models/TaxAttributeTest.js';
import { TaxAttributeTestType } from '../../../taxConditions/domain/models/TaxAttributeTestType.js';
import { type TaxCondition } from '../../../taxConditions/domain/models/TaxCondition.js';
import { TaxConditionType } from '../../../taxConditions/domain/models/TaxConditionType.js';
import { type TaxOrderAmountCondition } from '../../../taxConditions/domain/models/TaxOrderAmountCondition.js';
import { type TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { TaxPlaceLevel } from '../../../taxConditions/domain/models/TaxPlaceLevel.js';
import { type TaxSamePlaceCondition } from '../../../taxConditions/domain/models/TaxSamePlaceCondition.js';
import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';
import { TaxAddressField } from '../../../taxZones/domain/models/TaxAddressField.js';
import { buildDecidedTruth } from '../../../truths/domain/calculations/buildDecidedTruth.js';
import { isAnyTrue } from '../../../truths/domain/calculations/isAnyTrue.js';
import { negateTruth } from '../../../truths/domain/calculations/negateTruth.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { TaxableOrderInvalidError } from '../models/TaxableOrderInvalidError.js';
import { type TaxAttributeValue } from '../models/TaxAttributeValue.js';
import { TaxAttributeValueType } from '../models/TaxAttributeValueType.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';
import { evaluateTaxBuyerKind } from './evaluateTaxBuyerKind.js';
import { evaluateTaxZone } from './evaluateTaxZone.js';
import { isInTaxNumberRange } from './isInTaxNumberRange.js';

function compareAddressField(
  condition: TaxSamePlaceCondition,
  addressField: 'countryCode' | 'provinceCode',
  line: TaxLine,
  isSame: (first: string, second: string) => boolean,
): Truth<UnknownTaxFact> {
  const places: TaxPlace[] = [condition.firstPlace, condition.secondPlace];
  const first: string | null =
    line.addressByPlace[condition.firstPlace][addressField];
  const second: string | null =
    line.addressByPlace[condition.secondPlace][addressField];

  if (first !== null && second !== null) {
    return buildDecidedTruth(isSame(first, second));
  }

  const missing: UnknownTaxFact[] = places
    .filter(
      (place: TaxPlace): boolean =>
        line.addressByPlace[place][addressField] === null,
    )
    .map((place: TaxPlace): UnknownTaxFact => ({
      field: TaxAddressField[addressField],
      place,
      type: UnknownTaxFactType.addressField,
    }));

  return { isDecided: false, missing };
}

/** An address can name only the region around its province. */
function isSameProvince(
  countryCode: string,
  first: string,
  second: string,
): boolean {
  return (
    listIso3166SubdivisionLineage(countryCode, first).includes(second) ||
    listIso3166SubdivisionLineage(countryCode, second).includes(first)
  );
}

/** A country without provinces is all one province. */
function isSamePlace(
  condition: TaxSamePlaceCondition,
  line: TaxLine,
): Truth<UnknownTaxFact> {
  const isSameCountry: Truth<UnknownTaxFact> = compareAddressField(
    condition,
    'countryCode',
    line,
    (first: string, second: string): boolean => first === second,
  );
  const { countryCode }: TaxAddress = line.addressByPlace[condition.firstPlace];

  return condition.level === TaxPlaceLevel.province &&
    isSameCountry.isDecided &&
    isSameCountry.holds &&
    countryCode !== null &&
    hasIso3166Subdivisions(countryCode)
    ? compareAddressField(
        condition,
        'provinceCode',
        line,
        (first: string, second: string): boolean =>
          isSameProvince(countryCode, first, second),
      )
    : isSameCountry;
}

function passesAttributeTest(
  test: TaxAttributeTest,
  attribute: TaxAttributeValue,
): boolean {
  if (
    test.type === TaxAttributeTestType.flag &&
    attribute.type === TaxAttributeValueType.flag
  ) {
    return attribute.value === test.flag;
  }

  if (
    test.type === TaxAttributeTestType.number &&
    attribute.type === TaxAttributeValueType.number
  ) {
    return isInTaxNumberRange(
      test.range,
      buildFractionFromDecimal(attribute.value),
    );
  }

  if (
    test.type === TaxAttributeTestType.text &&
    attribute.type === TaxAttributeValueType.text
  ) {
    return test.values.includes(attribute.value) !== test.isNegated;
  }

  throw new TaxableOrderInvalidError();
}

function evaluateTaxAttribute(
  { key, subject, test }: TaxAttributeCondition,
  line: TaxLine,
  context: TaxCalculationContext,
): Truth<UnknownTaxFact> {
  const isOfLine: boolean = subject === TaxAttributeSubject.line;
  const attribute: TaxAttributeValue | undefined = (
    isOfLine ? line.attributes : context.order.buyer.attributes
  ).get(key);

  if (test.type === TaxAttributeTestType.presence) {
    return buildDecidedTruth((attribute !== undefined) === test.isPresent);
  }

  return attribute === undefined
    ? {
        isDecided: false,
        missing: [
          {
            key,
            lineId: isOfLine ? line.id : null,
            subject,
            type: UnknownTaxFactType.attribute,
          },
        ],
      }
    : buildDecidedTruth(passesAttributeTest(test, attribute));
}

function evaluateTaxOrderAmount(
  { currencyCode, range }: TaxOrderAmountCondition,
  context: TaxCalculationContext,
): Truth<UnknownTaxFact> {
  return currencyCode === context.order.currencyCode
    ? buildDecidedTruth(isInTaxNumberRange(range, context.orderAmount))
    : {
        isDecided: false,
        missing: [{ currencyCode, type: UnknownTaxFactType.orderAmount }],
      };
}

function negateWhen(
  isNegated: boolean,
  truth: Truth<UnknownTaxFact>,
): Truth<UnknownTaxFact> {
  return isNegated ? negateTruth(truth) : truth;
}

export function evaluateTaxCondition(
  condition: TaxCondition,
  line: TaxLine,
  context: TaxCalculationContext,
): Truth<UnknownTaxFact> {
  switch (condition.type) {
    case TaxConditionType.attribute:
      return evaluateTaxAttribute(condition, line, context);
    case TaxConditionType.buyerKind:
      return evaluateTaxBuyerKind(condition.buyerKind, context);
    case TaxConditionType.orderAmount:
      return evaluateTaxOrderAmount(condition, context);
    case TaxConditionType.place:
      return negateWhen(
        condition.isNegated,
        isAnyTrue(
          condition.taxZoneIds.map((taxZoneId: string): Truth<UnknownTaxFact> =>
            evaluateTaxZone(taxZoneId, condition.place, line, context),
          ),
        ),
      );
    case TaxConditionType.samePlace:
      return negateWhen(condition.isNegated, isSamePlace(condition, line));
    case TaxConditionType.supplyKind:
      return buildDecidedTruth(condition.supplyKinds.includes(line.supplyKind));
  }
}
