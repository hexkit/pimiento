import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeFulfillmentAdministrationFailure } from './describeFulfillmentAdministrationFailure.ts';

const SHIPPING_OPTION_FORM_MESSAGES: Readonly<
  Partial<Record<HttpApiFailureCode, string>>
> = {
  'currency-not-found': 'One of those currencies no longer exists.',
  'invalid-request':
    'Use a name of 1 to 128 characters, and amounts such as 10.50 with up to 8 decimals.',
};

export function describeShippingOptionFormFailure(
  code: HttpApiFailureCode,
): string {
  return (
    SHIPPING_OPTION_FORM_MESSAGES[code] ??
    describeFulfillmentAdministrationFailure(code)
  );
}
