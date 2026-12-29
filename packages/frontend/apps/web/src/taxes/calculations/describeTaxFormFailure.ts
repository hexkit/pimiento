import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeTaxAdministrationFailure } from './describeTaxAdministrationFailure.ts';

export function describeTaxFormFailure(
  code: HttpApiFailureCode,
  invalidRequestMessage: string,
): string {
  return code === 'invalid-request'
    ? invalidRequestMessage
    : describeTaxAdministrationFailure(code);
}
