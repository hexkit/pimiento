import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface CurrencyFormState {
  failureCode: HttpApiFailureCode | undefined;
  savedCount: number;
  savedName: string | undefined;
}
