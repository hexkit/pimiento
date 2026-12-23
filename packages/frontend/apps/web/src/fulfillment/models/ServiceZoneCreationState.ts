import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface ServiceZoneCreationState {
  createdName: string | undefined;
  failureCode: HttpApiFailureCode | undefined;
  name: string;
}
