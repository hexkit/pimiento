import { TaxAddressField } from '@pimiento/backend-tax-application';
import { TaxAddressField as TaxAddressFieldMessage } from '@pimiento/backend-tax-grpc';

export const TAX_ADDRESS_FIELD_MESSAGES: Readonly<
  Record<TaxAddressField, TaxAddressFieldMessage>
> = {
  [TaxAddressField.city]: TaxAddressFieldMessage.TAX_ADDRESS_FIELD_CITY,
  [TaxAddressField.countryCode]:
    TaxAddressFieldMessage.TAX_ADDRESS_FIELD_COUNTRY_CODE,
  [TaxAddressField.postalCode]:
    TaxAddressFieldMessage.TAX_ADDRESS_FIELD_POSTAL_CODE,
  [TaxAddressField.provinceCode]:
    TaxAddressFieldMessage.TAX_ADDRESS_FIELD_PROVINCE_CODE,
};
