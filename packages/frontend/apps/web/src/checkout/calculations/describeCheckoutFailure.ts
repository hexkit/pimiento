import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { type CheckoutFailureCode } from '../models/CheckoutFailureCode.ts';

const FORM_FAILURE_MESSAGES: Readonly<
  Record<Exclude<CheckoutFailureCode, HttpApiFailureCode>, string>
> = {
  'billing-country-missing': 'Choose the country of the billing address.',
  'billing-postal-code-missing':
    'Enter the postal code of the billing address, or say that it has none.',
  'billing-region-missing': 'Choose the region of the billing address.',
  'shipping-country-missing': 'Choose the country of the shipping address.',
  'shipping-option-missing': 'Choose a delivery for each group of items.',
  'shipping-postal-code-missing':
    'Enter the postal code of the shipping address, or say that it has none.',
  'shipping-region-missing': 'Choose the region of the shipping address.',
};

export function describeCheckoutFailure(code: CheckoutFailureCode): string {
  return isFormFailureCode(code)
    ? FORM_FAILURE_MESSAGES[code]
    : describeHttpApiFailure(code);
}

function isFormFailureCode(
  code: CheckoutFailureCode,
): code is keyof typeof FORM_FAILURE_MESSAGES {
  return code in FORM_FAILURE_MESSAGES;
}
