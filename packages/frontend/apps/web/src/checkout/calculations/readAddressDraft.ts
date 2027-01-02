import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type AddressDraft } from '../models/AddressDraft.ts';
import { type AddressField } from '../models/AddressField.ts';
import { type AddressKind } from '../models/AddressKind.ts';
import { buildAddressFieldName } from './buildAddressFieldName.ts';

const CHECKED_VALUE: string = 'true';

export function readAddressDraft(
  formData: FormData,
  kind: AddressKind,
): AddressDraft {
  function readNullableText(field: AddressField): string | null {
    return readNullableFormText(formData, buildAddressFieldName(kind, field));
  }

  function readText(field: AddressField): string {
    return readFormText(formData, buildAddressFieldName(kind, field)).trim();
  }

  return {
    address: {
      address1: readText('address1'),
      address2: readNullableText('address2'),
      city: readText('city'),
      company: readNullableText('company'),
      countryCode: readText('countryCode'),
      firstName: readText('firstName'),
      lastName: readText('lastName'),
      phone: readNullableText('phone'),
      postalCode: readNullableText('postalCode'),
      provinceCode: readNullableText('provinceCode'),
    },
    hasNoPostalCode: readText('hasNoPostalCode') === CHECKED_VALUE,
  };
}
