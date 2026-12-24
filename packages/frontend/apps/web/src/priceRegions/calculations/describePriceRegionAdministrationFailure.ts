import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

const PRICE_REGION_ADMINISTRATION_MESSAGES: Readonly<
  Partial<Record<HttpApiFailureCode, string>>
> = {
  'currency-not-found': 'That currency no longer exists.',
  forbidden:
    'Only admins and managers of this store can manage its price regions.',
  'invalid-request':
    'Use a name of 1 to 128 characters, and choose a currency and at least one country.',
  'price-region-country-already-used':
    'Another price region of this store already has one of those countries.',
  'price-region-not-found': 'That price region no longer exists.',
  'store-not-found': 'That store no longer exists.',
};

export function describePriceRegionAdministrationFailure(
  code: HttpApiFailureCode,
): string {
  return (
    PRICE_REGION_ADMINISTRATION_MESSAGES[code] ?? describeHttpApiFailure(code)
  );
}
