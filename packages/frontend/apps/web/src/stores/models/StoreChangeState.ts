import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface StoreChangeState {
  failureCode: HttpApiFailureCode | undefined;
}
