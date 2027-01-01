import {
  hasIso3166Subdivisions,
  isIso3166CountryCode,
  isIso3166SubdivisionCode,
} from '@pimiento/backend-iso-3166';

import { type CartAddress } from '../models/CartAddress.js';
import { isValidText } from './isValidText.js';

const MAXIMUM_ADDRESS_LINE_LENGTH: number = 255;
const MAXIMUM_NAME_LENGTH: number = 128;
const MAXIMUM_PHONE_LENGTH: number = 32;
const MAXIMUM_POSTAL_CODE_LENGTH: number = 16;

function isNullOrValidText(
  value: string | null,
  maximumLength: number,
): boolean {
  return value === null || isValidText(value, maximumLength);
}

function isValidProvince({ countryCode, provinceCode }: CartAddress): boolean {
  return provinceCode === null
    ? !hasIso3166Subdivisions(countryCode)
    : isIso3166SubdivisionCode(countryCode, provinceCode);
}

export function isValidCartAddress(address: CartAddress): boolean {
  return (
    isValidText(address.firstName, MAXIMUM_NAME_LENGTH) &&
    isValidText(address.lastName, MAXIMUM_NAME_LENGTH) &&
    isNullOrValidText(address.company, MAXIMUM_NAME_LENGTH) &&
    isValidText(address.address1, MAXIMUM_ADDRESS_LINE_LENGTH) &&
    isNullOrValidText(address.address2, MAXIMUM_ADDRESS_LINE_LENGTH) &&
    isNullOrValidText(address.postalCode, MAXIMUM_POSTAL_CODE_LENGTH) &&
    isValidText(address.city, MAXIMUM_NAME_LENGTH) &&
    isNullOrValidText(address.phone, MAXIMUM_PHONE_LENGTH) &&
    isIso3166CountryCode(address.countryCode) &&
    isValidProvince(address)
  );
}
