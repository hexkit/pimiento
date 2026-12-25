import { ProductFixtures } from '../../../application/fixtures/ProductFixtures.js';
import { type Product } from '../../../domain/models/Product.js';
import { type ProductImage } from '../../../domain/models/ProductImage.js';
import { type ProductOptionSelection } from '../../../domain/models/ProductOptionSelection.js';
import { type PrismaProduct } from '../models/PrismaProduct.js';

export class PrismaProductFixtures {
  public static get any(): PrismaProduct {
    return PrismaProductFixtures.#fromProduct(ProductFixtures.any);
  }

  public static get withRequiredFieldsOnly(): PrismaProduct {
    return PrismaProductFixtures.#fromProduct(
      ProductFixtures.withRequiredFieldsOnly,
    );
  }

  static #fromProduct(product: Product): PrismaProduct {
    return {
      categories: product.categoryIds.map(
        (categoryId: string): PrismaProduct['categories'][number] => ({
          category_id: categoryId,
          product_id: product.id,
        }),
      ),
      created_at: product.createdAt,
      description: product.description,
      handle: product.handle,
      height: product.height,
      hs_code: product.hsCode,
      id: product.id,
      images: product.images.map(
        (image: ProductImage): PrismaProduct['images'][number] => ({
          created_at: product.createdAt,
          id: image.id,
          product_id: product.id,
          rank: image.rank,
          updated_at: product.updatedAt,
          url: image.url,
        }),
      ),
      length: product.length,
      material: product.material,
      mid_code: product.midCode,
      options: product.options.map(
        (
          option: ProductOptionSelection,
          rank: number,
        ): PrismaProduct['options'][number] => ({
          option_id: option.optionId,
          product_id: product.id,
          rank,
          values: option.valueIds.map(
            (
              valueId: string,
            ): PrismaProduct['options'][number]['values'][number] => ({
              option_id: option.optionId,
              option_value_id: valueId,
              product_id: product.id,
            }),
          ),
        }),
      ),
      origin_country: product.originCountry,
      shipping_profile_id: product.shippingProfileId,
      status: product.status,
      store_id: product.storeId,
      subtitle: product.subtitle,
      tags: product.tagIds.map(
        (tagId: string): PrismaProduct['tags'][number] => ({
          product_id: product.id,
          tag_id: tagId,
        }),
      ),
      thumbnail: product.thumbnail,
      title: product.title,
      type_id: product.typeId,
      updated_at: product.updatedAt,
      weight: product.weight,
      width: product.width,
    };
  }
}
