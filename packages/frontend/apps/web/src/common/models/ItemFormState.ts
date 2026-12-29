import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface ItemFormState {
  failureCode: HttpApiFailureCode | undefined;
  savedCount: number;
  savedName: string | undefined;
}
