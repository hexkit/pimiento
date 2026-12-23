import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface ShippingProfileCreationState {
  createdName: string | undefined;
  failureCode: HttpApiFailureCode | undefined;
  name: string;
}
