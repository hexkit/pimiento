import { type ProductAttributesChanges } from '../../domain/models/ProductAttributesChanges.js';
import { type ProductStatus } from '../../domain/models/ProductStatus.js';
import { type ProductOptionToSet } from './ProductOptionToSet.js';

export interface ProductToUpdate extends ProductAttributesChanges {
  categoryIds: readonly string[] | undefined;
  categoryIdsToAdd: readonly string[];
  categoryIdsToRemove: readonly string[];
  description: string | null | undefined;
  handle: string | undefined;
  id: string;
  imageUrls: readonly string[] | undefined;
  options: readonly ProductOptionToSet[] | undefined;
  shippingProfileId: string | null | undefined;
  status: ProductStatus | undefined;
  storeId: string;
  subtitle: string | null | undefined;
  tagIds: readonly string[] | undefined;
  tagIdsToAdd: readonly string[];
  tagIdsToRemove: readonly string[];
  thumbnail: string | null | undefined;
  title: string | undefined;
  typeId: string | null | undefined;
}
