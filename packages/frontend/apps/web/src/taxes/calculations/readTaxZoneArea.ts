import {
  type TaxZoneAreaCreation,
  type TaxZoneAreaEffect,
  type TaxZonePostalCode,
} from '@pimiento/backend-http';

import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { taxZoneAreaEffectChoices } from '../data/taxZoneAreaEffectChoices.ts';
import { taxZonePostalCodeKindChoices } from '../data/taxZonePostalCodeKindChoices.ts';
import { type TaxZonePostalCodeKind } from '../models/TaxZonePostalCodeKind.ts';
import { readTaxChoice } from './readTaxChoice.ts';

function readPostalCode(
  formData: FormData,
  areaPath: string,
): TaxZonePostalCode | null {
  const kind: TaxZonePostalCodeKind | undefined = readTaxChoice(
    formData,
    `${areaPath}.postalCodeKind`,
    taxZonePostalCodeKindChoices,
  );

  switch (kind) {
    case 'exact':
    case 'prefix':
      return {
        type: kind,
        value: readFormText(formData, `${areaPath}.postalCode`),
      };
    case 'range':
      return {
        from: readFormText(formData, `${areaPath}.postalCodeFrom`),
        to: readFormText(formData, `${areaPath}.postalCodeTo`),
        type: kind,
      };
    case 'any':
    case undefined:
      return null;
  }
}

export function readTaxZoneArea(
  formData: FormData,
  areaPath: string,
): TaxZoneAreaCreation | undefined {
  const effect: TaxZoneAreaEffect | undefined = readTaxChoice(
    formData,
    `${areaPath}.effect`,
    taxZoneAreaEffectChoices,
  );

  return effect === undefined
    ? undefined
    : {
        city: readNullableFormText(formData, `${areaPath}.city`),
        countryCode: readFormText(formData, `${areaPath}.countryCode`),
        effect,
        postalCode: readPostalCode(formData, areaPath),
        provinceCode: readNullableFormText(
          formData,
          `${areaPath}.provinceCode`,
        ),
      };
}
