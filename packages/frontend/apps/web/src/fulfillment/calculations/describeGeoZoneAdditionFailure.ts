import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeFulfillmentAdministrationFailure } from './describeFulfillmentAdministrationFailure.ts';

export function describeGeoZoneAdditionFailure(
  code: HttpApiFailureCode,
): string {
  return code === 'invalid-request'
    ? 'Choose a country, at least one region when the area needs one, a city of 1 to 128 characters and postal codes of up to 16 characters, at most 50 areas at a time.'
    : describeFulfillmentAdministrationFailure(code);
}
