import { type ProductImage } from '../../../products/domain/models/ProductImage.js';
import { type PublishedProductOption } from './PublishedProductOption.js';

export interface PublishedProduct {
  description: string | null;
  handle: string;
  id: string;
  images: ProductImage[];
  isShippable: boolean;
  options: PublishedProductOption[];
  storeId: string;
  subtitle: string | null;
  thumbnail: string | null;
  title: string;
}
