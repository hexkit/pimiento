import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';
import { DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';

import { buildOneOrManyQuerySchema } from '../../../../http/adapter/open-api/calculations/buildOneOrManyQuerySchema.js';

const MAXIMUM_CART_PAGE_SIZE: number = 10;
const MAXIMUM_IDS: number = 50;
const MINIMUM_CART_PAGE_SIZE: number = 1;

export const cartIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The cart identifier. One that the user has no cart with, or that is not a UUID, answers 404 `cart-not-found`.',
  in: 'path',
  name: 'cartId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const cartItemIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The cart item identifier. One that the cart has no item with, or that is not a UUID, answers 404 `cart-item-not-found`.',
  in: 'path',
  name: 'cartItemId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const cartShippingMethodIdParameterObject: OpenApi3Dot1ParameterObject =
  {
    description:
      'The cart shipping method identifier. One that the cart has no shipping method with, or that is not a UUID, answers 404 `cart-shipping-method-not-found`.',
    in: 'path',
    name: 'cartShippingMethodId',
    required: true,
    schema: {
      type: 'string',
    },
  };

export const cartIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only carts with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID, or that belongs to a cart of another user, matches no cart.`,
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

export const cartStoreIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only carts in one of these stores, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?storeIds=a&storeIds=b\`. An identifier that is not a UUID matches no cart.`,
  explode: true,
  in: 'query',
  name: 'storeIds',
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

export const cartShippingOptionIdsParameterObject: OpenApi3Dot1ParameterObject =
  {
    description: `Only shipping options with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no shipping option.`,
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

export const cartIsCompletedParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'Only completed carts when `true`, and only open ones when `false`. Leave it out to list both.',
  in: 'query',
  name: 'isCompleted',
  required: false,
  schema: {
    type: 'boolean',
  },
};

export const cartPageSizeParameterObject: OpenApi3Dot1ParameterObject = {
  description: `The most carts a page holds, from 1 through ${String(MAXIMUM_CART_PAGE_SIZE)}. It is lower than in other lists because each cart carries its items.`,
  in: 'query',
  name: 'pageSize',
  required: false,
  schema: {
    default: DEFAULT_PAGE_SIZE,
    maximum: MAXIMUM_CART_PAGE_SIZE,
    minimum: MINIMUM_CART_PAGE_SIZE,
    type: 'integer',
  },
};
