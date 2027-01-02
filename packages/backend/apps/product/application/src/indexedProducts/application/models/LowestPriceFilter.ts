import { type PriceAmount } from '../../../prices/domain/models/PriceAmount.js';

export interface LowestPriceFilter {
  readonly currencyCode: string;
  readonly maximum?: PriceAmount | undefined;
  readonly minimum?: PriceAmount | undefined;
}
