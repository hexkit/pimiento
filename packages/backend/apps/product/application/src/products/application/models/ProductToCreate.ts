import { type ProductAttributes } from '../../domain/models/ProductAttributes.js';
import { type ProductStatus } from '../../domain/models/ProductStatus.js';
import { type ProductOptionToSet } from './ProductOptionToSet.js';

export interface ProductToCreate extends ProductAttributes {
  categoryIds: readonly string[];
  description: string | null;
  handle: string | null;
  imageUrls: readonly string[];
  options: readonly ProductOptionToSet[];
  shippingProfileId: string | null;
  status: ProductStatus;
  subtitle: string | null;
  tagIds: readonly string[];
  thumbnail: string | null;
  title: string;
  typeId: string | null;
}
