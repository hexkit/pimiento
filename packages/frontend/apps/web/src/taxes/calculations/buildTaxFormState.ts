import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { type TaxItem } from '../models/TaxItem.ts';

export function buildTaxFormState(
  previousState: TaxFormState,
  result: HttpApiResult<TaxItem>,
): TaxFormState {
  return result.isSuccess
    ? {
        failureCode: undefined,
        savedCount: previousState.savedCount + 1,
        savedName: result.value.name,
      }
    : {
        failureCode: result.code,
        savedCount: previousState.savedCount,
        savedName: undefined,
      };
}
