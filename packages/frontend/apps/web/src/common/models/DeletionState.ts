import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface DeletionState {
  failureCode: HttpApiFailureCode | undefined;
}
