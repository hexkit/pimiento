import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface FulfillmentSetCreationState {
  createdName: string | undefined;
  failureCode: HttpApiFailureCode | undefined;
  name: string;
}
