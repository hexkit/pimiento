import { type ProductAttributes } from '../../domain/models/ProductAttributes.js';
import { type ProductStatus } from '../../domain/models/ProductStatus.js';
import { type CreateProductImageCommand } from './CreateProductImageCommand.js';
import { type SetProductOptionCommand } from './SetProductOptionCommand.js';

export interface CreateProductCommand extends ProductAttributes {
  categoryIds: readonly string[];
  description: string | null;
  handle: string;
  id: string;
  images: readonly CreateProductImageCommand[];
  options: readonly SetProductOptionCommand[];
  shippingProfileId: string | null;
  status: ProductStatus;
  subtitle: string | null;
  tagIds: readonly string[];
  thumbnail: string | null;
  title: string;
  typeId: string | null;
}
