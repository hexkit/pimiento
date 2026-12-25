import { type PriceSetToCreate } from '../../../priceSets/application/models/PriceSetToCreate.js';
import { type ProductVariantFields } from '../../domain/models/ProductVariantFields.js';

export interface ProductVariantToUpdate extends ProductVariantFields {
  id: string;
  optionValueIds: readonly string[] | undefined;
  priceSet: PriceSetToCreate | undefined;
  productId: string;
  storeId: string;
}
