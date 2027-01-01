import { type OpenApi3Dot1RequestBodyObject } from '@inversifyjs/open-api-types/v3Dot1';

export const emailVerificationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/EmailVerification',
        },
      },
    },
    required: true,
  };

export const emailVerificationRequestRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/EmailVerificationRequest',
        },
      },
    },
    required: true,
  };

export const fulfillmentSetCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/FulfillmentSetCreation',
        },
      },
    },
    required: true,
  };

export const fulfillmentSetUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/FulfillmentSetUpdate',
        },
      },
    },
    required: true,
  };

export const geoZoneAdditionRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/GeoZoneAddition',
      },
    },
  },
  required: true,
};

export const idTokenCredentialsRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/IdTokenCredentials',
        },
      },
    },
    required: true,
  };

export const passwordResetRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/PasswordReset',
      },
    },
  },
  required: true,
};

export const passwordResetRequestRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/PasswordResetRequest',
        },
      },
    },
    required: true,
  };

export const passwordCredentialsRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/PasswordCredentials',
        },
      },
    },
    required: true,
  };

export const serviceZoneCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ServiceZoneCreation',
        },
      },
    },
    required: true,
  };

export const storeCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/StoreCreation',
      },
    },
  },
  required: true,
};

export const storeUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/StoreUpdate',
      },
    },
  },
  required: true,
};

export const shippingProfileCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ShippingProfileCreation',
        },
      },
    },
    required: true,
  };

export const shippingProfileUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ShippingProfileUpdate',
        },
      },
    },
    required: true,
  };

export const stockLocationCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/StockLocationCreation',
        },
      },
    },
    required: true,
  };

export const stockLocationUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/StockLocationUpdate',
        },
      },
    },
    required: true,
  };

export const currencyCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/CurrencyCreation',
        },
      },
    },
    required: true,
  };

export const currencyUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/CurrencyUpdate',
      },
    },
  },
  required: true,
};

export const priceRegionCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/PriceRegionCreation',
        },
      },
    },
    required: true,
  };

export const priceRegionUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/PriceRegionUpdate',
        },
      },
    },
    required: true,
  };

export const shippingOptionCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ShippingOptionCreation',
        },
      },
    },
    required: true,
  };

export const shippingOptionUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ShippingOptionUpdate',
        },
      },
    },
    required: true,
  };

export const productCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductCreation',
      },
    },
  },
  required: true,
};

export const productSearchRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductSearch',
      },
    },
  },
  required: true,
};

export const productUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ProductUpdate',
      },
    },
  },
  required: true,
};

export const productVariantCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ProductVariantCreation',
        },
      },
    },
    required: true,
  };

export const productVariantUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ProductVariantUpdate',
        },
      },
    },
    required: true,
  };

export const productOptionCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ProductOptionCreation',
        },
      },
    },
    required: true,
  };

export const productOptionUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ProductOptionUpdate',
        },
      },
    },
    required: true,
  };

export const productCategoryCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ProductCategoryCreation',
        },
      },
    },
    required: true,
  };

export const productCategoryUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ProductCategoryUpdate',
        },
      },
    },
    required: true,
  };

export const productTagCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ProductTagCreation',
        },
      },
    },
    required: true,
  };

export const productTagUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ProductTagUpdate',
        },
      },
    },
    required: true,
  };

export const productTypeCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ProductTypeCreation',
        },
      },
    },
    required: true,
  };

export const productTypeUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ProductTypeUpdate',
        },
      },
    },
    required: true,
  };

export const taxClassCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/TaxClassCreation',
        },
      },
    },
    required: true,
  };

export const taxClassUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/TaxClassUpdate',
      },
    },
  },
  required: true,
};

export const taxCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/TaxCreation',
      },
    },
  },
  required: true,
};

export const taxUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/TaxUpdate',
      },
    },
  },
  required: true,
};

export const taxRequirementCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/TaxRequirementCreation',
        },
      },
    },
    required: true,
  };

export const taxRequirementUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/TaxRequirementUpdate',
        },
      },
    },
    required: true,
  };

export const taxRuleCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/TaxRuleCreation',
      },
    },
  },
  required: true,
};

export const taxRuleUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/TaxRuleUpdate',
      },
    },
  },
  required: true,
};

export const taxZoneCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/TaxZoneCreation',
      },
    },
  },
  required: true,
};

export const taxZoneUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/TaxZoneUpdate',
      },
    },
  },
  required: true,
};

export const cartCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/CartCreation',
      },
    },
  },
  required: true,
};

export const cartItemCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/CartItemCreation',
        },
      },
    },
    required: true,
  };

export const cartItemUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/CartItemUpdate',
      },
    },
  },
  required: true,
};

export const cartShippingMethodCreationRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/CartShippingMethodCreation',
        },
      },
    },
    required: true,
  };

export const cartUpdateRequestBodyObject: OpenApi3Dot1RequestBodyObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/CartUpdate',
      },
    },
  },
  required: true,
};
