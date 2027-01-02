import { areAllTrue } from '../../../truths/domain/calculations/areAllTrue.js';
import { buildDecidedTruth } from '../../../truths/domain/calculations/buildDecidedTruth.js';
import { isAnyTrue } from '../../../truths/domain/calculations/isAnyTrue.js';
import { negateTruth } from '../../../truths/domain/calculations/negateTruth.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { type TaxAddress } from '../models/TaxAddress.js';
import { TaxAddressField } from '../models/TaxAddressField.js';
import { type TaxZone } from '../models/TaxZone.js';
import { type TaxZoneArea } from '../models/TaxZoneArea.js';
import { TaxZoneAreaEffect } from '../models/TaxZoneAreaEffect.js';
import { type TaxZonePostalCode } from '../models/TaxZonePostalCode.js';
import { evaluatePostalCode } from './evaluatePostalCode.js';
import { evaluateProvince } from './evaluateProvince.js';
import { normalizeCity } from './normalizeCity.js';

function evaluateField<TAreaValue>(
  field: TaxAddressField,
  areaValue: TAreaValue | null,
  addressValue: string | null,
  evaluate: (
    areaValue: TAreaValue,
    addressValue: string,
  ) => Truth<TaxAddressField>,
): Truth<TaxAddressField> {
  if (areaValue === null) {
    return buildDecidedTruth(true);
  }

  if (addressValue === null) {
    return { isDecided: false, missing: [field] };
  }

  return evaluate(areaValue, addressValue);
}

function isAddressInArea(
  area: TaxZoneArea,
  address: TaxAddress,
): Truth<TaxAddressField> {
  const truth: Truth<TaxAddressField> = areAllTrue([
    evaluateField(
      TaxAddressField.countryCode,
      area.countryCode,
      address.countryCode,
      (areaCountryCode: string, countryCode: string): Truth<TaxAddressField> =>
        buildDecidedTruth(areaCountryCode === countryCode),
    ),
    evaluateField(
      TaxAddressField.provinceCode,
      area.provinceCode,
      address.provinceCode,
      (
        areaProvinceCode: string,
        provinceCode: string,
      ): Truth<TaxAddressField> =>
        evaluateProvince(areaProvinceCode, provinceCode, area.countryCode),
    ),
    evaluateField(
      TaxAddressField.city,
      area.city,
      address.city,
      (areaCity: string, city: string): Truth<TaxAddressField> =>
        buildDecidedTruth(normalizeCity(areaCity) === normalizeCity(city)),
    ),
    evaluateField(
      TaxAddressField.postalCode,
      area.postalCode,
      address.postalCode,
      (
        areaPostalCode: TaxZonePostalCode,
        postalCode: string,
      ): Truth<TaxAddressField> =>
        evaluatePostalCode(areaPostalCode, postalCode, area.countryCode),
    ),
  ]);

  return truth.isDecided
    ? truth
    : { isDecided: false, missing: truth.missing.slice(0, 1) };
}

export function isAddressInTaxZone(
  taxZone: Pick<TaxZone, 'areas'>,
  address: TaxAddress,
): Truth<TaxAddressField> {
  const [isIncluded, isExcluded]: [
    Truth<TaxAddressField>,
    Truth<TaxAddressField>,
  ] = [TaxZoneAreaEffect.include, TaxZoneAreaEffect.exclude].map(
    (effect: TaxZoneAreaEffect): Truth<TaxAddressField> =>
      isAnyTrue(
        taxZone.areas
          .filter((area: TaxZoneArea): boolean => area.effect === effect)
          .map((area: TaxZoneArea): Truth<TaxAddressField> =>
            isAddressInArea(area, address),
          ),
      ),
  ) as [Truth<TaxAddressField>, Truth<TaxAddressField>];

  const isInside: Truth<TaxAddressField> = areAllTrue([
    isIncluded,
    negateTruth(isExcluded),
  ]);

  return isInside.isDecided
    ? isInside
    : { isDecided: false, missing: [...new Set(isInside.missing)] };
}
