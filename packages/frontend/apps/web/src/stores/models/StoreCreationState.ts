import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface StoreCreationState {
  failureCode: HttpApiFailureCode | undefined;
  name: string;
}
