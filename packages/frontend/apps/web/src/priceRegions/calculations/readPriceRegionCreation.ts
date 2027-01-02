import { type PriceRegionCreation } from '@pimiento/backend-http';

import { readFormTexts } from '../../common/calculations/readFormTexts.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';

export function readPriceRegionCreation(
  formData: FormData,
): PriceRegionCreation | undefined {
  const [firstCountryCode, ...otherCountryCodes]: string[] = readFormTexts(
    formData,
    'countryCodes',
  );

  if (firstCountryCode === undefined) {
    return undefined;
  }

  return {
    countryCodes: [firstCountryCode, ...otherCountryCodes],
    currencyCode: readFormText(formData, 'currencyCode'),
    name: readFormText(formData, 'name'),
    pricesIncludeTax: formData.has('pricesIncludeTax'),
  };
}
