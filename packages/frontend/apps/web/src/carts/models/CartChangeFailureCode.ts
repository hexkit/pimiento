import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export type CartChangeFailureCode =
  | HttpApiFailureCode
  | 'address-removal-not-confirmed';
