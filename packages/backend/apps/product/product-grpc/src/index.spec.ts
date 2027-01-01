import { describe, expect, it } from 'vitest';

import {
  IndexedProductServiceClient,
  IndexedProductServiceService,
  ProductCategoryServiceClient,
  ProductCategoryServiceService,
  productErrorDomain,
  ProductErrorReason,
  ProductOptionServiceClient,
  ProductOptionServiceService,
  ProductServiceClient,
  ProductServiceService,
  ProductTagServiceClient,
  ProductTagServiceService,
  ProductTypeServiceClient,
  ProductTypeServiceService,
  ProductVariantServiceClient,
  ProductVariantServiceService,
  PublishedProductServiceClient,
  PublishedProductServiceService,
  PublishedProductVariantServiceClient,
  PublishedProductVariantServiceService,
} from './index.js';

describe(ProductServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the ProductService definition', () => {
        expect(ProductServiceClient.service).toBe(ProductServiceService);
      });

      it.each<[keyof typeof ProductServiceService, string]>([
        ['createMany', '/product.product.v1.ProductService/CreateMany'],
        ['deleteMany', '/product.product.v1.ProductService/DeleteMany'],
        ['findMany', '/product.product.v1.ProductService/FindMany'],
        ['findOne', '/product.product.v1.ProductService/FindOne'],
        ['update', '/product.product.v1.ProductService/Update'],
      ])('should expose %s', (method, path: string) => {
        expect(ProductServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the product service', () => {
        expect(ProductServiceClient.serviceName).toBe(
          'product.product.v1.ProductService',
        );
      });
    });
  });
});

describe(ProductCategoryServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the ProductCategoryService definition', () => {
        expect(ProductCategoryServiceClient.service).toBe(
          ProductCategoryServiceService,
        );
      });

      it.each<[keyof typeof ProductCategoryServiceService, string]>([
        ['createMany', '/product.product.v1.ProductCategoryService/CreateMany'],
        ['deleteMany', '/product.product.v1.ProductCategoryService/DeleteMany'],
        ['findMany', '/product.product.v1.ProductCategoryService/FindMany'],
        ['findOne', '/product.product.v1.ProductCategoryService/FindOne'],
        ['update', '/product.product.v1.ProductCategoryService/Update'],
      ])('should expose %s', (method, path: string) => {
        expect(ProductCategoryServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the product category service', () => {
        expect(ProductCategoryServiceClient.serviceName).toBe(
          'product.product.v1.ProductCategoryService',
        );
      });
    });
  });
});

describe(ProductOptionServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the ProductOptionService definition', () => {
        expect(ProductOptionServiceClient.service).toBe(
          ProductOptionServiceService,
        );
      });

      it.each<[keyof typeof ProductOptionServiceService, string]>([
        ['createMany', '/product.product.v1.ProductOptionService/CreateMany'],
        ['deleteMany', '/product.product.v1.ProductOptionService/DeleteMany'],
        ['findMany', '/product.product.v1.ProductOptionService/FindMany'],
        ['findOne', '/product.product.v1.ProductOptionService/FindOne'],
        ['update', '/product.product.v1.ProductOptionService/Update'],
      ])('should expose %s', (method, path: string) => {
        expect(ProductOptionServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the product option service', () => {
        expect(ProductOptionServiceClient.serviceName).toBe(
          'product.product.v1.ProductOptionService',
        );
      });
    });
  });
});

describe(IndexedProductServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the IndexedProductService definition', () => {
        expect(IndexedProductServiceClient.service).toBe(
          IndexedProductServiceService,
        );
      });

      it.each<[keyof typeof IndexedProductServiceService, string]>([
        ['findMany', '/product.product.v1.IndexedProductService/FindMany'],
        ['findOne', '/product.product.v1.IndexedProductService/FindOne'],
      ])('should expose %s', (method, path: string) => {
        expect(IndexedProductServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the product tag service', () => {
        expect(IndexedProductServiceClient.serviceName).toBe(
          'product.product.v1.IndexedProductService',
        );
      });
    });
  });
});

describe(ProductTagServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the ProductTagService definition', () => {
        expect(ProductTagServiceClient.service).toBe(ProductTagServiceService);
      });

      it.each<[keyof typeof ProductTagServiceService, string]>([
        ['createMany', '/product.product.v1.ProductTagService/CreateMany'],
        ['deleteMany', '/product.product.v1.ProductTagService/DeleteMany'],
        ['findMany', '/product.product.v1.ProductTagService/FindMany'],
        ['findOne', '/product.product.v1.ProductTagService/FindOne'],
        ['update', '/product.product.v1.ProductTagService/Update'],
      ])('should expose %s', (method, path: string) => {
        expect(ProductTagServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the product tag service', () => {
        expect(ProductTagServiceClient.serviceName).toBe(
          'product.product.v1.ProductTagService',
        );
      });
    });
  });
});

describe(ProductTypeServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the ProductTypeService definition', () => {
        expect(ProductTypeServiceClient.service).toBe(
          ProductTypeServiceService,
        );
      });

      it.each<[keyof typeof ProductTypeServiceService, string]>([
        ['createMany', '/product.product.v1.ProductTypeService/CreateMany'],
        ['deleteMany', '/product.product.v1.ProductTypeService/DeleteMany'],
        ['findMany', '/product.product.v1.ProductTypeService/FindMany'],
        ['findOne', '/product.product.v1.ProductTypeService/FindOne'],
        ['update', '/product.product.v1.ProductTypeService/Update'],
      ])('should expose %s', (method, path: string) => {
        expect(ProductTypeServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the product type service', () => {
        expect(ProductTypeServiceClient.serviceName).toBe(
          'product.product.v1.ProductTypeService',
        );
      });
    });
  });
});

describe(ProductVariantServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the ProductVariantService definition', () => {
        expect(ProductVariantServiceClient.service).toBe(
          ProductVariantServiceService,
        );
      });

      it.each<[keyof typeof ProductVariantServiceService, string]>([
        ['createMany', '/product.product.v1.ProductVariantService/CreateMany'],
        ['deleteMany', '/product.product.v1.ProductVariantService/DeleteMany'],
        ['findMany', '/product.product.v1.ProductVariantService/FindMany'],
        ['findOne', '/product.product.v1.ProductVariantService/FindOne'],
        ['update', '/product.product.v1.ProductVariantService/Update'],
      ])('should expose %s', (method, path: string) => {
        expect(ProductVariantServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the product variant service', () => {
        expect(ProductVariantServiceClient.serviceName).toBe(
          'product.product.v1.ProductVariantService',
        );
      });
    });
  });
});

describe('the product error domain', () => {
  describe('when read', () => {
    it('should be the product protobuf package', () => {
      expect(productErrorDomain).toBe('product.product.v1');
    });
  });
});

describe('the product error reasons', () => {
  describe('when read', () => {
    it.each<[ProductErrorReason, string]>([
      [ProductErrorReason.STORE_NOT_FOUND, 'STORE_NOT_FOUND'],
      [
        ProductErrorReason.STORE_DIRECTORY_UNAVAILABLE,
        'STORE_DIRECTORY_UNAVAILABLE',
      ],
      [
        ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
        'PRODUCT_DATABASE_UNAVAILABLE',
      ],
      [ProductErrorReason.INVALID_PRODUCT, 'INVALID_PRODUCT'],
      [ProductErrorReason.INVALID_PRODUCT_QUERY, 'INVALID_PRODUCT_QUERY'],
      [ProductErrorReason.PRODUCT_NOT_FOUND, 'PRODUCT_NOT_FOUND'],
      [
        ProductErrorReason.PRODUCT_HANDLE_ALREADY_USED,
        'PRODUCT_HANDLE_ALREADY_USED',
      ],
      [ProductErrorReason.PRODUCT_IMAGE_NOT_FOUND, 'PRODUCT_IMAGE_NOT_FOUND'],
      [
        ProductErrorReason.PRODUCT_VARIANT_NOT_FOUND,
        'PRODUCT_VARIANT_NOT_FOUND',
      ],
      [
        ProductErrorReason.PRODUCT_VARIANT_CODE_ALREADY_USED,
        'PRODUCT_VARIANT_CODE_ALREADY_USED',
      ],
      [
        ProductErrorReason.PRODUCT_VARIANT_OPTIONS_ALREADY_USED,
        'PRODUCT_VARIANT_OPTIONS_ALREADY_USED',
      ],
      [
        ProductErrorReason.INVALID_PRODUCT_VARIANT_OPTIONS,
        'INVALID_PRODUCT_VARIANT_OPTIONS',
      ],
      [ProductErrorReason.PRODUCT_OPTION_NOT_FOUND, 'PRODUCT_OPTION_NOT_FOUND'],
      [ProductErrorReason.PRODUCT_OPTION_IN_USE, 'PRODUCT_OPTION_IN_USE'],
      [
        ProductErrorReason.PRODUCT_CATEGORY_NOT_FOUND,
        'PRODUCT_CATEGORY_NOT_FOUND',
      ],
      [
        ProductErrorReason.PRODUCT_CATEGORY_HANDLE_ALREADY_USED,
        'PRODUCT_CATEGORY_HANDLE_ALREADY_USED',
      ],
      [
        ProductErrorReason.PRODUCT_CATEGORY_HAS_CHILDREN,
        'PRODUCT_CATEGORY_HAS_CHILDREN',
      ],
      [
        ProductErrorReason.INVALID_PRODUCT_CATEGORY_PARENT,
        'INVALID_PRODUCT_CATEGORY_PARENT',
      ],
      [ProductErrorReason.PRODUCT_TAG_NOT_FOUND, 'PRODUCT_TAG_NOT_FOUND'],
      [
        ProductErrorReason.PRODUCT_TAG_VALUE_ALREADY_USED,
        'PRODUCT_TAG_VALUE_ALREADY_USED',
      ],
      [ProductErrorReason.PRODUCT_TYPE_NOT_FOUND, 'PRODUCT_TYPE_NOT_FOUND'],
      [
        ProductErrorReason.PRODUCT_TYPE_VALUE_ALREADY_USED,
        'PRODUCT_TYPE_VALUE_ALREADY_USED',
      ],
      [
        ProductErrorReason.SHIPPING_PROFILE_NOT_FOUND,
        'SHIPPING_PROFILE_NOT_FOUND',
      ],
      [
        ProductErrorReason.SHIPPING_PROFILE_DIRECTORY_UNAVAILABLE,
        'SHIPPING_PROFILE_DIRECTORY_UNAVAILABLE',
      ],
      [ProductErrorReason.CURRENCY_NOT_FOUND, 'CURRENCY_NOT_FOUND'],
      [ProductErrorReason.INVALID_PRICE, 'INVALID_PRICE'],
      [
        ProductErrorReason.PRICE_SERVICE_UNAVAILABLE,
        'PRICE_SERVICE_UNAVAILABLE',
      ],
    ])('should name %s by its proto value name', (reason, name: string) => {
      expect(reason).toBe(name);
    });
  });
});

describe(PublishedProductServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the PublishedProductService definition', () => {
        expect(PublishedProductServiceClient.service).toBe(
          PublishedProductServiceService,
        );
      });

      it.each<[keyof typeof PublishedProductServiceService, string]>([
        ['findMany', '/product.product.v1.PublishedProductService/FindMany'],
        ['findOne', '/product.product.v1.PublishedProductService/FindOne'],
      ])('should expose %s', (method, path: string) => {
        expect(PublishedProductServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the published product service', () => {
        expect(PublishedProductServiceClient.serviceName).toBe(
          'product.product.v1.PublishedProductService',
        );
      });
    });
  });
});

describe(PublishedProductVariantServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the PublishedProductVariantService definition', () => {
        expect(PublishedProductVariantServiceClient.service).toBe(
          PublishedProductVariantServiceService,
        );
      });

      it.each<[keyof typeof PublishedProductVariantServiceService, string]>([
        [
          'findMany',
          '/product.product.v1.PublishedProductVariantService/FindMany',
        ],
        [
          'findOne',
          '/product.product.v1.PublishedProductVariantService/FindOne',
        ],
      ])('should expose %s', (method, path: string) => {
        expect(PublishedProductVariantServiceClient.service[method].path).toBe(
          path,
        );
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the published product variant service', () => {
        expect(PublishedProductVariantServiceClient.serviceName).toBe(
          'product.product.v1.PublishedProductVariantService',
        );
      });
    });
  });
});
