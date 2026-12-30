import { type OpenApi3Dot1ResponseObject } from '@inversifyjs/open-api-types/v3Dot1';

export const createdProductResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/Product',
      },
    },
  },
  description:
    'The created product, with the exclusive options created for it.',
};

export const updatedProductResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/Product',
      },
    },
  },
  description: 'The product, as stored now.',
};

export const deletedProductResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The product, its variants with their price sets, its images and its exclusive options are deleted. No body is returned.',
};

export const productPageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductPage',
      },
    },
  },
  description:
    'One page of the products of the store that match, ordered by title, then by identifier, with the page and the page size it was read with. A page past the last match has no items.',
};

export const productSearchResultPageResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ProductSearchResultPage',
        },
      },
    },
    description:
      'One page of the published products that match, in the order asked for, with the page and the page size it was read with. A page past the last match has no items. A product is found moments after it changes.',
  };

export const createdProductVariantResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductVariant',
      },
    },
  },
  description: 'The created product variant, with its price set.',
};

export const updatedProductVariantResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductVariant',
      },
    },
  },
  description: 'The product variant, as stored now, with its price set.',
};

export const deletedProductVariantResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The product variant and its price set are deleted. No body is returned.',
};

export const productVariantPageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductVariantPage',
      },
    },
  },
  description:
    'One page of the variants of the product, with their price sets, ordered by rank, then by title, then by identifier, with the page and the page size it was read with. A page past the last product variant has no items.',
};

export const createdProductOptionResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductOption',
      },
    },
  },
  description:
    'The created product option, with its values. The products of the store share it.',
};

export const updatedProductOptionResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductOption',
      },
    },
  },
  description: 'The product option, as stored now, with its values.',
};

export const deletedProductOptionResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The product option and its values are deleted. No body is returned.',
};

export const productOptionPageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductOptionPage',
      },
    },
  },
  description:
    'One page of the product options of the store that match, with their values, ordered by title, then by identifier, with the page and the page size it was read with. A page past the last match has no items.',
};

export const createdProductCategoryResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ProductCategory',
        },
      },
    },
    description: 'The created product category.',
  };

export const updatedProductCategoryResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ProductCategory',
        },
      },
    },
    description: 'The product category, as stored now.',
  };

export const deletedProductCategoryResponseObject: OpenApi3Dot1ResponseObject =
  {
    description:
      'The product category is deleted, and its products remain without it. No body is returned.',
  };

export const productCategoryPageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductCategoryPage',
      },
    },
  },
  description:
    'One page of the product categories of the store whose name matches, ordered by rank, then by name, then by identifier, with the page and the page size it was read with. A page past the last match has no items.',
};

export const createdProductTagResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductTag',
      },
    },
  },
  description: 'The created product tag.',
};

export const updatedProductTagResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductTag',
      },
    },
  },
  description: 'The renamed product tag.',
};

export const deletedProductTagResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The product tag is deleted, and its products remain without it. No body is returned.',
};

export const productTagPageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductTagPage',
      },
    },
  },
  description:
    'One page of the product tags of the store whose value matches, ordered by value, then by identifier, with the page and the page size it was read with. A page past the last match has no items.',
};

export const createdProductTypeResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductType',
      },
    },
  },
  description: 'The created product type.',
};

export const updatedProductTypeResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductType',
      },
    },
  },
  description: 'The renamed product type.',
};

export const deletedProductTypeResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The product type is deleted, and its products remain without it. No body is returned.',
};

export const productTypePageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductTypePage',
      },
    },
  },
  description:
    'One page of the product types of the store whose value matches, ordered by value, then by identifier, with the page and the page size it was read with. A page past the last match has no items.',
};
