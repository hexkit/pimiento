import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { type CartAdditionOutcome } from '../models/CartAdditionOutcome.ts';

export function findCartAdditionFailureCode(
  result: HttpApiResult<CartAdditionOutcome>,
): CartAdditionFailureCode | undefined {
  if (!result.isSuccess) {
    return result.code;
  }

  return result.value.status === 'failed'
    ? result.value.failureCode
    : undefined;
}
