import {
  type TaxEffect,
  type TaxPlace,
  type TaxRoundingLevel,
  type TaxRoundingMode,
} from '@pimiento/backend-http';

import { readFormText } from '../../users/calculations/readFormText.ts';
import { taxEffectChoices } from '../data/taxEffectChoices.ts';
import { taxPlaceChoices } from '../data/taxPlaceChoices.ts';
import { taxRoundingLevelChoices } from '../data/taxRoundingLevelChoices.ts';
import { taxRoundingModeChoices } from '../data/taxRoundingModeChoices.ts';
import { type TaxSettings } from '../models/TaxSettings.ts';
import { readTaxChoice } from './readTaxChoice.ts';
import { readTaxFlag } from './readTaxFlag.ts';
import { readTaxName } from './readTaxName.ts';

export function readTaxSettings(formData: FormData): TaxSettings | undefined {
  const effect: TaxEffect | undefined = readTaxChoice(
    formData,
    'effect',
    taxEffectChoices,
  );
  const level: TaxRoundingLevel | undefined = readTaxChoice(
    formData,
    'roundingLevel',
    taxRoundingLevelChoices,
  );
  const mode: TaxRoundingMode | undefined = readTaxChoice(
    formData,
    'roundingMode',
    taxRoundingModeChoices,
  );
  const place: TaxPlace | undefined = readTaxChoice(
    formData,
    'place',
    taxPlaceChoices,
  );

  return effect === undefined ||
    level === undefined ||
    mode === undefined ||
    place === undefined
    ? undefined
    : {
        effect,
        isNeverIncluded: readTaxFlag(formData, 'isNeverIncluded'),
        name: readTaxName(formData),
        place,
        rounding: { level, mode },
        taxZoneId: readFormText(formData, 'taxZoneId'),
      };
}
