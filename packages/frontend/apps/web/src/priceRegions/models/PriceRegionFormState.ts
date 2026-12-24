import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface PriceRegionFormState {
  failureCode: HttpApiFailureCode | undefined;
  savedCount: number;
  savedName: string | undefined;
}
