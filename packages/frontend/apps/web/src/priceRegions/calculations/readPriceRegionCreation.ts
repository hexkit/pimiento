import { type PriceRegionCreation } from '@pimiento/backend-http';

import { readFormText } from '../../users/calculations/readFormText.ts';

export function readPriceRegionCreation(
  formData: FormData,
): PriceRegionCreation | undefined {
  const [firstCountryCode, ...otherCountryCodes]: string[] = formData
    .getAll('countryCodes')
    .filter(
      (value: FormDataEntryValue): value is string => typeof value === 'string',
    );

  if (firstCountryCode === undefined) {
    return undefined;
  }

  return {
    countryCodes: [firstCountryCode, ...otherCountryCodes],
    currencyCode: readFormText(formData, 'currencyCode'),
    name: readFormText(formData, 'name'),
  };
}
