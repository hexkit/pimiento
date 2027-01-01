import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeFulfillmentAdministrationFailure } from './describeFulfillmentAdministrationFailure.ts';

export function describeStockLocationFormFailure(
  code: HttpApiFailureCode,
): string {
  return code === 'invalid-request'
    ? 'Use a name of 1 to 128 characters and an address with a street, a country and, if the country has regions, a region.'
    : describeFulfillmentAdministrationFailure(code);
}
