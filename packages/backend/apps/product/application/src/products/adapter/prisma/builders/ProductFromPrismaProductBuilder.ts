import { type Builder } from '@pimiento/backend-patterns';

import { type Product } from '../../../domain/models/Product.js';
import { type ProductImage } from '../../../domain/models/ProductImage.js';
import { type ProductOptionSelection } from '../../../domain/models/ProductOptionSelection.js';
import { ProductStatus } from '../../../domain/models/ProductStatus.js';
import { type PrismaProduct } from '../models/PrismaProduct.js';

export class ProductFromPrismaProductBuilder implements Builder<
  Product,
  [PrismaProduct]
> {
  public build(product: PrismaProduct): Product {
    return {
      categoryIds: product.categories.map(
        (category: PrismaProduct['categories'][number]): string =>
          category.category_id,
      ),
      createdAt: product.created_at,
      description: product.description,
      handle: product.handle,
      height: product.height,
      hsCode: product.hs_code,
      id: product.id,
      images: product.images.map(
        (image: PrismaProduct['images'][number]): ProductImage => ({
          id: image.id,
          rank: image.rank,
          url: image.url,
        }),
      ),
      length: product.length,
      material: product.material,
      midCode: product.mid_code,
      options: product.options.map(
        (option: PrismaProduct['options'][number]): ProductOptionSelection => ({
          optionId: option.option_id,
          valueIds: option.values.map(
            (
              value: PrismaProduct['options'][number]['values'][number],
            ): string => value.option_value_id,
          ),
        }),
      ),
      originCountry: product.origin_country,
      shippingProfileId: product.shipping_profile_id,
      status: ProductStatus[product.status],
      storeId: product.store_id,
      subtitle: product.subtitle,
      tagIds: product.tags.map(
        (tag: PrismaProduct['tags'][number]): string => tag.tag_id,
      ),
      thumbnail: product.thumbnail,
      title: product.title,
      typeId: product.type_id,
      updatedAt: product.updated_at,
      weight: product.weight,
      width: product.width,
    };
  }
}
