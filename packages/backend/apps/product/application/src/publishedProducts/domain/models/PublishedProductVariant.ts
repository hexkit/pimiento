import { type LowestPrice } from '../../../prices/domain/models/LowestPrice.js';

export interface PublishedProductVariant {
  id: string;
  imageIds: string[];
  lowestPrices: LowestPrice[];
  optionValueIds: string[];
  productId: string;
  storeId: string;
  thumbnail: string | null;
  title: string;
}
