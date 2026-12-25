import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';

export function buildProductFormState<TValue>(
  previousState: ProductFormState,
  result: HttpApiResult<TValue>,
  readName: (value: TValue) => string,
): ProductFormState {
  return result.isSuccess
    ? {
        failureCode: undefined,
        savedCount: previousState.savedCount + 1,
        savedName: readName(result.value),
      }
    : {
        failureCode: result.code,
        savedCount: previousState.savedCount,
        savedName: undefined,
      };
}
