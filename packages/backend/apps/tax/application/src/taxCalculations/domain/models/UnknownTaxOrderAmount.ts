import { type UnknownTaxFactType } from './UnknownTaxFactType.js';

/** What the order amounts to in a currency other than its own. */
export interface UnknownTaxOrderAmount {
  currencyCode: string;
  type: UnknownTaxFactType.orderAmount;
}
