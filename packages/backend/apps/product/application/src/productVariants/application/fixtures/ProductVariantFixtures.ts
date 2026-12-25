import { ProductOptionFixtures } from '../../../productOptions/application/fixtures/ProductOptionFixtures.js';
import { type ProductOptionValue } from '../../../productOptions/domain/models/ProductOptionValue.js';
import { ProductFixtures } from '../../../products/application/fixtures/ProductFixtures.js';
import { type ProductImage } from '../../../products/domain/models/ProductImage.js';
import { type ProductVariant } from '../../domain/models/ProductVariant.js';

const [SMALL_VALUE, MEDIUM_VALUE]: ProductOptionValue[] =
  ProductOptionFixtures.any.values;
const [FRONT_IMAGE]: ProductImage[] = ProductFixtures.any.images;

export class ProductVariantFixtures {
  public static get any(): ProductVariant {
    const fixture: ProductVariant = {
      barcode: '0001',
      createdAt: new Date('2026-12-20T00:00:00.000Z'),
      ean: '4006381333931',
      height: 2,
      hsCode: '620520',
      id: 'a0000000-0000-4000-8000-000000000001',
      imageIds: [(FRONT_IMAGE as ProductImage).id],
      length: 30,
      material: 'Linen',
      midCode: 'ESEXAMPLE',
      optionValueIds: [(SMALL_VALUE as ProductOptionValue).id],
      originCountry: 'ES',
      priceSetId: 'b0000000-0000-4000-8000-000000000001',
      productId: ProductFixtures.any.id,
      rank: 0,
      sku: 'SHIRT-S',
      storeId: ProductFixtures.any.storeId,
      thumbnail: 'https://cdn.example.com/s.png',
      title: 'Linen shirt S',
      upc: '036000291452',
      updatedAt: new Date('2026-12-20T00:00:00.000Z'),
      weight: 0.2,
      width: 20,
    };

    return fixture;
  }

  public static get withRequiredFieldsOnly(): ProductVariant {
    const fixture: ProductVariant = {
      ...ProductVariantFixtures.any,
      barcode: null,
      ean: null,
      height: null,
      hsCode: null,
      id: 'a0000000-0000-4000-8000-000000000002',
      imageIds: [],
      length: null,
      material: null,
      midCode: null,
      optionValueIds: [(MEDIUM_VALUE as ProductOptionValue).id],
      originCountry: null,
      priceSetId: 'b0000000-0000-4000-8000-000000000002',
      rank: 1,
      sku: null,
      thumbnail: null,
      title: 'Linen shirt M',
      upc: null,
      weight: null,
      width: null,
    };

    return fixture;
  }
}
