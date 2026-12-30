import { type PriceAmount } from './PriceAmount.js';

export interface IndexedProductPrice extends PriceAmount {
  currencyCode: string;
}
