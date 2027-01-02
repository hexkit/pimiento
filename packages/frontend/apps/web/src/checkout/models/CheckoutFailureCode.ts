import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { type AddressGap } from './AddressGap.ts';

export type CheckoutFailureCode =
  | AddressGap
  | HttpApiFailureCode
  | 'shipping-option-missing';
