import { type CartCountryQuestion } from '../models/CartCountryQuestion.ts';
import { describeCartCountryDifference } from './describeCartCountryDifference.ts';

export function describeCartCountryQuestion(
  { cartCountryCode, isShippingAddressRemoved }: CartCountryQuestion,
  countryCode: string,
): string {
  return [
    describeCartCountryDifference(cartCountryCode, countryCode),
    'If you change the country of the cart, the prices of what it has can change.',
    ...(isShippingAddressRemoved
      ? ['Its shipping address will be removed.']
      : []),
  ].join(' ');
}
