import { type ProductAttributes } from './ProductAttributes.js';
import { type ProductImage } from './ProductImage.js';
import { type ProductOptionSelection } from './ProductOptionSelection.js';
import { type ProductStatus } from './ProductStatus.js';

export interface Product extends ProductAttributes {
  categoryIds: string[];
  createdAt: Date;
  description: string | null;
  handle: string;
  id: string;
  images: ProductImage[];
  options: ProductOptionSelection[];
  shippingProfileId: string | null;
  status: ProductStatus;
  storeId: string;
  subtitle: string | null;
  tagIds: string[];
  thumbnail: string | null;
  title: string;
  typeId: string | null;
  updatedAt: Date;
}
