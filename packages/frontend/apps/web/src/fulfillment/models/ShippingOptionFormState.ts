import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface ShippingOptionFormState {
  failureCode: HttpApiFailureCode | undefined;
  savedCount: number;
  savedName: string | undefined;
}
