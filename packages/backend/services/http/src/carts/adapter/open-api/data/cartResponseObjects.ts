import { type OpenApi3Dot1ResponseObject } from '@inversifyjs/open-api-types/v3Dot1';

export const createdCartResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/Cart',
      },
    },
  },
  description: 'The created cart, without items.',
};

export const cartPageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/CartPage',
      },
    },
  },
  description: 'One page of the carts of the user. Empty when none matches.',
};

export const updatedCartResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The cart is updated. No body is returned: read the cart to know its new amounts and issues.',
};

export const addedCartItemResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The product variant is in the cart. No body is returned: read the cart to know its new amounts and issues.',
};

export const updatedCartItemResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The quantity is replaced. No body is returned: read the cart to know its new amounts and issues.',
};

export const deletedCartItemResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The item is deleted. No body is returned: read the cart to know its new amounts and issues.',
};

export const addedCartShippingMethodResponseObject: OpenApi3Dot1ResponseObject =
  {
    description:
      'The shipping method is in the cart, and replaces the one of the same shipping profile. No body is returned: read the cart to know its new amounts and issues.',
  };

export const deletedCartShippingMethodResponseObject: OpenApi3Dot1ResponseObject =
  {
    description:
      'The shipping method is deleted. No body is returned: read the cart to know its new amounts and issues.',
  };

export const cartShippingOptionPageResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/CartShippingOptionPage',
        },
      },
    },
    description:
      'One page of the shipping options the cart can use. Empty when the cart has no shipping address, when it is completed, or when nothing can send its items there.',
  };
