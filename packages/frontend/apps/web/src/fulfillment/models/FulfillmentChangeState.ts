import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface FulfillmentChangeState {
  failureCode: HttpApiFailureCode | undefined;
}
