import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

const FULFILLMENT_ADMINISTRATION_MESSAGES: Readonly<
  Partial<Record<HttpApiFailureCode, string>>
> = {
  forbidden:
    'Only admins and managers of this store can manage its fulfillment sets, shipping profiles and shipping options.',
  'fulfillment-set-not-found': 'That fulfillment set no longer exists.',
  'geo-zone-not-found': 'That area is no longer in this service zone.',
  'invalid-request': 'Use a name of 1 to 128 characters.',
  'service-zone-not-found': 'That service zone no longer exists.',
  'shipping-option-not-found': 'That shipping option no longer exists.',
  'shipping-profile-not-found': 'That shipping profile no longer exists.',
  'store-not-found': 'That store no longer exists.',
};

export function describeFulfillmentAdministrationFailure(
  code: HttpApiFailureCode,
): string {
  return (
    FULFILLMENT_ADMINISTRATION_MESSAGES[code] ?? describeHttpApiFailure(code)
  );
}
