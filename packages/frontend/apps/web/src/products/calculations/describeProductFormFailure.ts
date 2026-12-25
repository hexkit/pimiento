import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeProductAdministrationFailure } from './describeProductAdministrationFailure.ts';

export function describeProductFormFailure(
  code: HttpApiFailureCode,
  invalidRequestMessage: string,
): string {
  return code === 'invalid-request'
    ? invalidRequestMessage
    : describeProductAdministrationFailure(code);
}
