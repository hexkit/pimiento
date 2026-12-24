import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

const CURRENCY_ADMINISTRATION_MESSAGES: Readonly<
  Partial<Record<HttpApiFailureCode, string>>
> = {
  'currency-not-found': 'That currency no longer exists.',
  forbidden: 'Only admins can manage currencies.',
  'invalid-request':
    'Use a code of 1 to 32 lowercase letters, a name of up to 128 characters and symbols of up to 16.',
};

export function describeCurrencyAdministrationFailure(
  code: HttpApiFailureCode,
): string {
  return CURRENCY_ADMINISTRATION_MESSAGES[code] ?? describeHttpApiFailure(code);
}
