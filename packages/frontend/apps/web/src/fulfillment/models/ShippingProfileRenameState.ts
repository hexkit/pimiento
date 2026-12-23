import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface ShippingProfileRenameState {
  failureCode: HttpApiFailureCode | undefined;
  name: string;
  renamedName: string | undefined;
}
