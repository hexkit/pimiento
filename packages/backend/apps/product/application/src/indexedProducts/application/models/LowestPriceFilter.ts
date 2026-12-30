import { type PriceAmount } from '../../domain/models/PriceAmount.js';

export interface LowestPriceFilter {
  readonly currencyCode: string;
  readonly maximum?: PriceAmount | undefined;
  readonly minimum?: PriceAmount | undefined;
}
