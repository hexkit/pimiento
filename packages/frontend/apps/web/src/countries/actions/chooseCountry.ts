'use server';

import { readFormText } from '../../users/calculations/readFormText.ts';
import { isCountryCode } from '../calculations/isCountryCode.ts';
import { writeCountryCookie } from '../server/countryCookie.ts';

export async function chooseCountry(formData: FormData): Promise<void> {
  const countryCode: string = readFormText(formData, 'countryCode');

  if (isCountryCode(countryCode)) {
    await writeCountryCookie(countryCode);
  }
}
