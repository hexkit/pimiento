import { type CartCountryAgreement } from '../models/CartCountryAgreement.ts';
import { type CartCountryQuestion } from '../models/CartCountryQuestion.ts';

/** What a shopper agrees to with a yes to the question. */
export function buildCartCountryAgreement(
  question: CartCountryQuestion | undefined,
): CartCountryAgreement {
  if (question === undefined) {
    return 'none';
  }

  return question.isShippingAddressRemoved ? 'country-and-address' : 'country';
}
