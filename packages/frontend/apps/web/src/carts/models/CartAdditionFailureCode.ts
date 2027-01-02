import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export type CartAdditionFailureCode =
  | HttpApiFailureCode
  | 'addition-in-doubt'
  | 'item-no-longer-waiting'
  | 'too-many-waiting-items';
