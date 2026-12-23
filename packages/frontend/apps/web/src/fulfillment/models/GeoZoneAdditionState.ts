import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface GeoZoneAdditionState {
  addedCount: number | undefined;
  failureCode: HttpApiFailureCode | undefined;
}
