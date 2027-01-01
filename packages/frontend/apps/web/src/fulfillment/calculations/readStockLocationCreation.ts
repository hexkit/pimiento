import { type StockLocationCreation } from '@pimiento/backend-http';

import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';

export function readStockLocationCreation(
  formData: FormData,
): StockLocationCreation {
  return {
    address: {
      address1: readFormText(formData, 'address1').trim(),
      address2: readNullableFormText(formData, 'address2'),
      city: readNullableFormText(formData, 'city'),
      company: readNullableFormText(formData, 'company'),
      countryCode: readFormText(formData, 'countryCode'),
      phone: readNullableFormText(formData, 'phone'),
      postalCode: readNullableFormText(formData, 'postalCode'),
      provinceCode: readNullableFormText(formData, 'provinceCode'),
    },
    name: readFormText(formData, 'name').trim(),
  };
}
