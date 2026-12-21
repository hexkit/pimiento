import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

const STORE_ADMINISTRATION_MESSAGES: Readonly<
  Partial<Record<HttpApiFailureCode, string>>
> = {
  forbidden: 'Only admins can manage stores.',
  'invalid-request': 'Type at least 3 characters of the email.',
  'user-not-found': 'That user no longer exists.',
};

export function describeStoreAdministrationFailure(
  code: HttpApiFailureCode,
): string {
  return STORE_ADMINISTRATION_MESSAGES[code] ?? describeHttpApiFailure(code);
}
