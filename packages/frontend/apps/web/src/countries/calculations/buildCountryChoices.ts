import { type StoreCountry } from '@pimiento/backend-http';

import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { findCountryName } from '../../fulfillment/calculations/findCountryName.ts';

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
