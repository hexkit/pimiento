import { readFormText } from '../../users/calculations/readFormText.ts';
import { type CartCountryAgreement } from '../models/CartCountryAgreement.ts';

export function readCartCountryAgreement(
  formData: FormData,
): CartCountryAgreement {
  const agreement: string = readFormText(formData, 'agreement');

  return agreement === 'country' || agreement === 'country-and-address'
    ? agreement
    : 'none';
}
