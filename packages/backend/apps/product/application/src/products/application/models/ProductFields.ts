import { type ProductAttributesChanges } from '../../domain/models/ProductAttributesChanges.js';
import { type CreateProductImageCommand } from './CreateProductImageCommand.js';
import { type SetProductOptionCommand } from './SetProductOptionCommand.js';

export interface ProductFields extends ProductAttributesChanges {
  categoryIds: readonly string[] | undefined;
  description: string | null | undefined;
  handle: string | undefined;
  images: readonly CreateProductImageCommand[] | undefined;
  options: readonly SetProductOptionCommand[] | undefined;
  subtitle: string | null | undefined;
  tagIds: readonly string[] | undefined;
  thumbnail: string | null | undefined;
  title: string | undefined;
}
