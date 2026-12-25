import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';

import { buildOneOrManyQuerySchema } from '../../../../http/adapter/open-api/calculations/buildOneOrManyQuerySchema.js';

const MAXIMUM_IDS: number = 50;
const MAXIMUM_LIKE_LENGTH: number = 128;
const MAXIMUM_STATUSES: number = 4;
const MINIMUM_LIKE_LENGTH: number = 3;

export const productIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The product identifier. One that the store has no product with, or that is not a UUID, answers 404 `product-not-found`.',
  in: 'path',
  name: 'productId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const productIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only products with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no product.`,
  explode: true,
  in: 'query',
  name: 'ids',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      minLength: 1,
      type: 'string',
    },
    MAXIMUM_IDS,
  ),
  style: 'form',
};

export const productTitleLikeParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'Only products whose title contains this text, ignoring case. At least 3 characters once trimmed. Leave it out to list every product of the store.',
  in: 'query',
  name: 'titleLike',
  required: false,
  schema: {
    maxLength: MAXIMUM_LIKE_LENGTH,
    minLength: MINIMUM_LIKE_LENGTH,
    type: 'string',
  },
};

export const productStatusesParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'Only products with one of these statuses. Repeat the parameter for each status: `?statuses=draft&statuses=published`.',
  explode: true,
  in: 'query',
  name: 'statuses',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      enum: ['draft', 'proposed', 'published', 'rejected'],
      type: 'string',
    },
    MAXIMUM_STATUSES,
  ),
  style: 'form',
};

export const productVariantIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The product variant identifier. One that the product has no product variant with, or that is not a UUID, answers 404 `product-variant-not-found`.',
  in: 'path',
  name: 'productVariantId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const productVariantIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only product variants with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no product variant.`,
  explode: true,
  in: 'query',
  name: 'ids',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      minLength: 1,
      type: 'string',
    },
    MAXIMUM_IDS,
  ),
  style: 'form',
};

export const productOptionIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The product option identifier. One that the store has no product option with, or that is not a UUID, answers 404 `product-option-not-found`.',
  in: 'path',
  name: 'productOptionId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const productOptionIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only product options with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no product option.`,
  explode: true,
  in: 'query',
  name: 'ids',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      minLength: 1,
      type: 'string',
    },
    MAXIMUM_IDS,
  ),
  style: 'form',
};

export const productOptionTitleLikeParameterObject: OpenApi3Dot1ParameterObject =
  {
    description:
      'Only product options whose title contains this text, ignoring case. At least 3 characters once trimmed. Leave it out to list every product option of the store.',
    in: 'query',
    name: 'titleLike',
    required: false,
    schema: {
      maxLength: MAXIMUM_LIKE_LENGTH,
      minLength: MINIMUM_LIKE_LENGTH,
      type: 'string',
    },
  };

export const productOptionIsExclusiveParameterObject: OpenApi3Dot1ParameterObject =
  {
    description:
      'Only exclusive product options when `true`, and only those the products of the store share when `false`. Leave it out to list both.',
    in: 'query',
    name: 'isExclusive',
    required: false,
    schema: {
      type: 'boolean',
    },
  };

export const productCategoryIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The product category identifier. One that the store has no product category with, or that is not a UUID, answers 404 `product-category-not-found`.',
  in: 'path',
  name: 'productCategoryId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const productCategoryIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only product categories with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no product category.`,
  explode: true,
  in: 'query',
  name: 'ids',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      minLength: 1,
      type: 'string',
    },
    MAXIMUM_IDS,
  ),
  style: 'form',
};

export const productCategoryNameLikeParameterObject: OpenApi3Dot1ParameterObject =
  {
    description:
      'Only product categories whose name contains this text, ignoring case. At least 3 characters once trimmed. Leave it out to list every product category of the store.',
    in: 'query',
    name: 'nameLike',
    required: false,
    schema: {
      maxLength: MAXIMUM_LIKE_LENGTH,
      minLength: MINIMUM_LIKE_LENGTH,
      type: 'string',
    },
  };

export const productTagIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The product tag identifier. One that the store has no product tag with, or that is not a UUID, answers 404 `product-tag-not-found`.',
  in: 'path',
  name: 'productTagId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const productTagIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only product tags with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no product tag.`,
  explode: true,
  in: 'query',
  name: 'ids',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      minLength: 1,
      type: 'string',
    },
    MAXIMUM_IDS,
  ),
  style: 'form',
};

export const productTagValueLikeParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'Only product tags whose value contains this text, ignoring case. At least 3 characters once trimmed. Leave it out to list every product tag of the store.',
  in: 'query',
  name: 'valueLike',
  required: false,
  schema: {
    maxLength: MAXIMUM_LIKE_LENGTH,
    minLength: MINIMUM_LIKE_LENGTH,
    type: 'string',
  },
};

export const productTypeIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The product type identifier. One that the store has no product type with, or that is not a UUID, answers 404 `product-type-not-found`.',
  in: 'path',
  name: 'productTypeId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const productTypeIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only product types with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no product type.`,
  explode: true,
  in: 'query',
  name: 'ids',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      minLength: 1,
      type: 'string',
    },
    MAXIMUM_IDS,
  ),
  style: 'form',
};

export const productTypeValueLikeParameterObject: OpenApi3Dot1ParameterObject =
  {
    description:
      'Only product types whose value contains this text, ignoring case. At least 3 characters once trimmed. Leave it out to list every product type of the store.',
    in: 'query',
    name: 'valueLike',
    required: false,
    schema: {
      maxLength: MAXIMUM_LIKE_LENGTH,
      minLength: MINIMUM_LIKE_LENGTH,
      type: 'string',
    },
  };
