import { type PriceAmount } from './PriceAmount.js';

export interface LowestPrice extends PriceAmount {
  currencyCode: string;
}
