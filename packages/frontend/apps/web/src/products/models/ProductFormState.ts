import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface ProductFormState {
  failureCode: HttpApiFailureCode | undefined;
  savedCount: number;
  savedName: string | undefined;
}
