import {
  type Product as HttpProduct,
  type ProductCategory as HttpProductCategory,
  type ProductCategoryCreation,
  type ProductCreation,
  type ProductOption as HttpProductOption,
  type ProductTag as HttpProductTag,
  type ProductType as HttpProductType,
  type ProductVariant as HttpProductVariant,
  type ProductVariantCreation,
} from '@pimiento/backend-http';
import {
  type CreateProduct,
  type CreateProductVariant,
  type Product,
  type ProductCategory,
  type ProductOption,
  ProductStatus,
  type ProductTag,
  type ProductType,
  type ProductVariant,
} from '@pimiento/backend-product-grpc';

import { FulfillmentFixtures } from '../../../../fulfillment/adapter/http/fixtures/FulfillmentFixtures.js';
import { PriceFixtures } from '../../../../prices/adapter/http/fixtures/PriceFixtures.js';
import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';
import { TaxFixtures } from '../../../../taxes/adapter/http/fixtures/TaxFixtures.js';
import { type GrpcPhysicalAttributes } from '../models/GrpcPhysicalAttributes.js';
import { type HttpPhysicalAttributes } from '../models/HttpPhysicalAttributes.js';

type AnyPhysicalAttributes = Required<
  Pick<ProductCreation, keyof GrpcPhysicalAttributes>
>;

export class ProductFixtures {
  public static get anyPhysicalAttributes(): AnyPhysicalAttributes {
    const fixture: AnyPhysicalAttributes = {
      height: 70.5,
      hsCode: '6109.10',
      length: 50,
      material: 'Cotton',
      midCode: 'ESACMOUT12MAD',
      originCountry: 'ES',
      weight: 180,
      width: 2,
    };

    return fixture;
  }

  public static get httpPhysicalAttributesWithNulls(): HttpPhysicalAttributes {
    const fixture: HttpPhysicalAttributes = {
      height: null,
      hsCode: null,
      length: null,
      material: null,
      midCode: null,
      originCountry: null,
      weight: null,
      width: null,
    };

    return fixture;
  }

  public static get anyProductCategory(): ProductCategory {
    const fixture: ProductCategory = {
      ancestors: [
        { id: 'a1000000-0000-4000-8000-000000000002', name: 'Clothing' },
      ],
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      description: 'Everything with sleeves',
      effectiveTaxClass: {
        productCategoryId: 'a1000000-0000-4000-8000-000000000001',
        taxClassId: TaxFixtures.anyTaxClass.id,
      },
      handle: 'shirts',
      id: 'a1000000-0000-4000-8000-000000000001',
      isActive: true,
      isInternal: false,
      mpath:
        'a1000000-0000-4000-8000-000000000002.a1000000-0000-4000-8000-000000000001',
      name: 'Shirts',
      parentCategoryId: 'a1000000-0000-4000-8000-000000000002',
      rank: 3,
      storeId: StoreFixtures.any.id,
      taxClassId: TaxFixtures.anyTaxClass.id,
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get anyProductCategoryCreation(): Required<ProductCategoryCreation> {
    const fixture: Required<ProductCategoryCreation> = {
      description: 'Everything with sleeves',
      handle: 'shirts',
      isActive: true,
      isInternal: false,
      name: 'Shirts',
      parentCategoryId: 'a1000000-0000-4000-8000-000000000002',
      rank: 3,
      taxClassId: TaxFixtures.anyTaxClass.id,
    };

    return fixture;
  }

  public static get anyHttpProductCategory(): HttpProductCategory {
    const fixture: HttpProductCategory = {
      ancestors: [
        { id: 'a1000000-0000-4000-8000-000000000002', name: 'Clothing' },
      ],
      description: 'Everything with sleeves',
      effectiveTaxClass: {
        productCategoryId: 'a1000000-0000-4000-8000-000000000001',
        taxClassId: TaxFixtures.anyTaxClass.id,
      },
      handle: 'shirts',
      id: ProductFixtures.anyProductCategory.id,
      isActive: true,
      isInternal: false,
      name: 'Shirts',
      parentCategoryId: 'a1000000-0000-4000-8000-000000000002',
      rank: 3,
      storeId: StoreFixtures.any.id,
      taxClassId: TaxFixtures.anyTaxClass.id,
    };

    return fixture;
  }

  public static get anyProductOption(): ProductOption {
    const fixture: ProductOption = {
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      id: 'b1000000-0000-4000-8000-000000000001',
      isExclusive: false,
      storeId: StoreFixtures.any.id,
      title: 'Size',
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      values: [
        { id: 'b2000000-0000-4000-8000-000000000001', rank: 0, value: 'S' },
        { id: 'b2000000-0000-4000-8000-000000000002', rank: 1, value: 'M' },
      ],
    };

    return fixture;
  }

  public static get anyHttpProductOption(): HttpProductOption {
    const fixture: HttpProductOption = {
      id: ProductFixtures.anyProductOption.id,
      isExclusive: false,
      storeId: StoreFixtures.any.id,
      title: 'Size',
      values: [
        { id: 'b2000000-0000-4000-8000-000000000001', value: 'S' },
        { id: 'b2000000-0000-4000-8000-000000000002', value: 'M' },
      ],
    };

    return fixture;
  }

  public static get anyProductTag(): ProductTag {
    const fixture: ProductTag = {
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      id: 'c1000000-0000-4000-8000-000000000001',
      storeId: StoreFixtures.any.id,
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      value: 'summer',
    };

    return fixture;
  }

  public static get anyHttpProductTag(): HttpProductTag {
    const fixture: HttpProductTag = {
      id: ProductFixtures.anyProductTag.id,
      storeId: StoreFixtures.any.id,
      value: 'summer',
    };

    return fixture;
  }

  public static get anyProductType(): ProductType {
    const fixture: ProductType = {
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      id: 'd1000000-0000-4000-8000-000000000001',
      storeId: StoreFixtures.any.id,
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      value: 'clothing',
    };

    return fixture;
  }

  public static get anyHttpProductType(): HttpProductType {
    const fixture: HttpProductType = {
      id: ProductFixtures.anyProductType.id,
      storeId: StoreFixtures.any.id,
      value: 'clothing',
    };

    return fixture;
  }

  public static get anyProduct(): Product {
    const fixture: Product = {
      ...ProductFixtures.anyPhysicalAttributes,
      categoryIds: [ProductFixtures.anyProductCategory.id],
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      description: 'A plain shirt',
      effectiveTaxClass: {
        productCategoryId: 'a1000000-0000-4000-8000-000000000001',
        taxClassId: TaxFixtures.anyTaxClass.id,
      },
      handle: 'plain-shirt',
      id: 'e1000000-0000-4000-8000-000000000001',
      images: [
        {
          id: 'e2000000-0000-4000-8000-000000000001',
          rank: 0,
          url: 'https://images.example.com/front.png',
        },
      ],
      options: [
        {
          optionId: ProductFixtures.anyProductOption.id,
          valueIds: ['b2000000-0000-4000-8000-000000000001'],
        },
      ],
      shippingProfileId: FulfillmentFixtures.anyShippingProfile.id,
      status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
      storeId: StoreFixtures.any.id,
      subtitle: 'For every day',
      tagIds: [ProductFixtures.anyProductTag.id],
      thumbnail: 'https://images.example.com/thumbnail.png',
      title: 'Plain shirt',
      typeId: ProductFixtures.anyProductType.id,
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get productWithRequiredFieldsOnly(): Product {
    const fixture: Product = {
      categoryIds: [],
      handle: 'plain-shirt',
      id: ProductFixtures.anyProduct.id,
      images: [],
      options: [],
      status: ProductStatus.PRODUCT_STATUS_DRAFT,
      storeId: StoreFixtures.any.id,
      tagIds: [],
      title: 'Plain shirt',
    };

    return fixture;
  }

  public static get anyProductCreation(): Required<ProductCreation> {
    const fixture: Required<ProductCreation> = {
      ...ProductFixtures.anyPhysicalAttributes,
      categoryIds: [ProductFixtures.anyProductCategory.id],
      description: 'A plain shirt',
      handle: 'plain-shirt',
      imageUrls: ['https://images.example.com/front.png'],
      options: [
        {
          optionId: ProductFixtures.anyProductOption.id,
          valueIds: ['b2000000-0000-4000-8000-000000000001'],
        },
        { title: 'Fit', values: ['Slim', 'Loose'] },
      ],
      shippingProfileId: FulfillmentFixtures.anyShippingProfile.id,
      status: 'published',
      subtitle: 'For every day',
      tagIds: [ProductFixtures.anyProductTag.id],
      thumbnail: 'https://images.example.com/thumbnail.png',
      title: 'Plain shirt',
      typeId: ProductFixtures.anyProductType.id,
    };

    return fixture;
  }

  public static get anyCreateProduct(): CreateProduct {
    const fixture: CreateProduct = {
      ...ProductFixtures.anyPhysicalAttributes,
      categoryIds: [ProductFixtures.anyProductCategory.id],
      description: 'A plain shirt',
      handle: 'plain-shirt',
      imageUrls: ['https://images.example.com/front.png'],
      options: [
        {
          selection: {
            $case: 'existing',
            existing: {
              optionId: ProductFixtures.anyProductOption.id,
              valueIds: ['b2000000-0000-4000-8000-000000000001'],
            },
          },
        },
        {
          selection: {
            $case: 'exclusive',
            exclusive: { title: 'Fit', values: ['Slim', 'Loose'] },
          },
        },
      ],
      shippingProfileId: FulfillmentFixtures.anyShippingProfile.id,
      status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
      subtitle: 'For every day',
      tagIds: [ProductFixtures.anyProductTag.id],
      thumbnail: 'https://images.example.com/thumbnail.png',
      title: 'Plain shirt',
      typeId: ProductFixtures.anyProductType.id,
    };

    return fixture;
  }

  public static get anyHttpProduct(): HttpProduct {
    const fixture: HttpProduct = {
      ...ProductFixtures.anyPhysicalAttributes,
      categoryIds: [ProductFixtures.anyProductCategory.id],
      description: 'A plain shirt',
      effectiveTaxClass: {
        productCategoryId: 'a1000000-0000-4000-8000-000000000001',
        taxClassId: TaxFixtures.anyTaxClass.id,
      },
      handle: 'plain-shirt',
      id: ProductFixtures.anyProduct.id,
      images: [
        {
          id: 'e2000000-0000-4000-8000-000000000001',
          url: 'https://images.example.com/front.png',
        },
      ],
      options: [
        {
          optionId: ProductFixtures.anyProductOption.id,
          valueIds: ['b2000000-0000-4000-8000-000000000001'],
        },
      ],
      shippingProfileId: FulfillmentFixtures.anyShippingProfile.id,
      status: 'published',
      storeId: StoreFixtures.any.id,
      subtitle: 'For every day',
      tagIds: [ProductFixtures.anyProductTag.id],
      thumbnail: 'https://images.example.com/thumbnail.png',
      title: 'Plain shirt',
      typeId: ProductFixtures.anyProductType.id,
    };

    return fixture;
  }

  public static get httpProductWithRequiredFieldsOnly(): HttpProduct {
    const fixture: HttpProduct = {
      ...ProductFixtures.httpPhysicalAttributesWithNulls,
      categoryIds: [],
      description: null,
      effectiveTaxClass: null,
      handle: 'plain-shirt',
      id: ProductFixtures.anyProduct.id,
      images: [],
      options: [],
      shippingProfileId: null,
      status: 'draft',
      storeId: StoreFixtures.any.id,
      subtitle: null,
      tagIds: [],
      thumbnail: null,
      title: 'Plain shirt',
      typeId: null,
    };

    return fixture;
  }

  public static get anyProductVariant(): ProductVariant {
    const fixture: ProductVariant = {
      ...ProductFixtures.anyPhysicalAttributes,
      barcode: 'barcode-1',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      ean: 'ean-1',
      id: 'f1000000-0000-4000-8000-000000000001',
      imageIds: ['e2000000-0000-4000-8000-000000000001'],
      optionValueIds: ['b2000000-0000-4000-8000-000000000001'],
      priceSetId: PriceFixtures.anyPrice.priceSetId,
      productId: ProductFixtures.anyProduct.id,
      rank: 2,
      sku: 'sku-1',
      storeId: StoreFixtures.any.id,
      thumbnail: 'https://images.example.com/small.png',
      title: 'Small',
      upc: 'upc-1',
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get productVariantWithRequiredFieldsOnly(): ProductVariant {
    const fixture: ProductVariant = {
      id: ProductFixtures.anyProductVariant.id,
      imageIds: [],
      optionValueIds: [],
      priceSetId: PriceFixtures.anyPrice.priceSetId,
      productId: ProductFixtures.anyProduct.id,
      rank: 0,
      storeId: StoreFixtures.any.id,
      title: 'Small',
    };

    return fixture;
  }

  public static get anyProductVariantCreation(): Required<ProductVariantCreation> {
    const fixture: Required<ProductVariantCreation> = {
      ...ProductFixtures.anyPhysicalAttributes,
      barcode: 'barcode-1',
      ean: 'ean-1',
      imageIds: ['e2000000-0000-4000-8000-000000000001'],
      optionValueIds: ['b2000000-0000-4000-8000-000000000001'],
      priceSet: { prices: [{ currencyCode: 'usd', decimals: 2, value: 1050 }] },
      rank: 2,
      sku: 'sku-1',
      thumbnail: 'https://images.example.com/small.png',
      title: 'Small',
      upc: 'upc-1',
    };

    return fixture;
  }

  public static get anyCreateProductVariant(): CreateProductVariant {
    const fixture: CreateProductVariant = {
      ...ProductFixtures.anyPhysicalAttributes,
      barcode: 'barcode-1',
      ean: 'ean-1',
      imageIds: ['e2000000-0000-4000-8000-000000000001'],
      optionValueIds: ['b2000000-0000-4000-8000-000000000001'],
      priceSet: {
        prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
      },
      rank: 2,
      sku: 'sku-1',
      thumbnail: 'https://images.example.com/small.png',
      title: 'Small',
      upc: 'upc-1',
    };

    return fixture;
  }

  public static get anyHttpProductVariant(): HttpProductVariant {
    const fixture: HttpProductVariant = {
      ...ProductFixtures.anyPhysicalAttributes,
      barcode: 'barcode-1',
      ean: 'ean-1',
      id: ProductFixtures.anyProductVariant.id,
      imageIds: ['e2000000-0000-4000-8000-000000000001'],
      optionValueIds: ['b2000000-0000-4000-8000-000000000001'],
      priceSet: {
        id: PriceFixtures.anyPrice.priceSetId,
        prices: [{ currencyCode: 'usd', decimals: 2, value: 1050 }],
      },
      productId: ProductFixtures.anyProduct.id,
      rank: 2,
      sku: 'sku-1',
      storeId: StoreFixtures.any.id,
      thumbnail: 'https://images.example.com/small.png',
      title: 'Small',
      upc: 'upc-1',
    };

    return fixture;
  }

  public static get httpProductVariantWithRequiredFieldsOnly(): HttpProductVariant {
    const fixture: HttpProductVariant = {
      ...ProductFixtures.httpPhysicalAttributesWithNulls,
      barcode: null,
      ean: null,
      id: ProductFixtures.anyProductVariant.id,
      imageIds: [],
      optionValueIds: [],
      priceSet: { id: PriceFixtures.anyPrice.priceSetId, prices: [] },
      productId: ProductFixtures.anyProduct.id,
      rank: 0,
      sku: null,
      storeId: StoreFixtures.any.id,
      thumbnail: null,
      title: 'Small',
      upc: null,
    };

    return fixture;
  }
}
