import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface CartItemChangeState {
  failureCode: HttpApiFailureCode | undefined;
}
