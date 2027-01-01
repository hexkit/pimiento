import { type PriceAmount } from '../../../prices/domain/models/PriceAmount.js';

export interface IndexedProductPrice extends PriceAmount {
  currencyCode: string;
}
