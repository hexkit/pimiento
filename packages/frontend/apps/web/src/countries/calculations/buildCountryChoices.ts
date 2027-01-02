import { type StoreCountry } from '@pimiento/backend-http';

import { findCountryName } from '../../common/calculations/findCountryName.ts';
import { type SelectChoice } from '../../common/models/SelectChoice.ts';

export function buildCountryChoices(
  storeCountries: readonly StoreCountry[],
): SelectChoice[] {
  return storeCountries
    .map(({ countryCode }: StoreCountry): SelectChoice => ({
      label: findCountryName(countryCode),
      value: countryCode,
    }))
    .sort((choice: SelectChoice, otherChoice: SelectChoice): number =>
      choice.label.localeCompare(otherChoice.label, 'en'),
    );
}
