import { type HttpOperation } from '../../http/models/HttpOperation.js';

const CARTS_PATH: string = '/v1/carts';
const CART_PATH: string = `${CARTS_PATH}/{cartId}`;
const CART_ITEMS_PATH: string = `${CART_PATH}/items`;
const CART_SHIPPING_METHODS_PATH: string = `${CART_PATH}/shipping-methods`;

export const addCartItemOperation: HttpOperation = {
  method: 'POST',
  path: CART_ITEMS_PATH,
};

export const addCartShippingMethodOperation: HttpOperation = {
  method: 'POST',
  path: CART_SHIPPING_METHODS_PATH,
};

export const createCartOperation: HttpOperation = {
  method: 'POST',
  path: CARTS_PATH,
};

export const deleteCartItemOperation: HttpOperation = {
  method: 'DELETE',
  path: `${CART_ITEMS_PATH}/{cartItemId}`,
};

export const deleteCartShippingMethodOperation: HttpOperation = {
  method: 'DELETE',
  path: `${CART_SHIPPING_METHODS_PATH}/{cartShippingMethodId}`,
};

export const searchCartShippingOptionsOperation: HttpOperation = {
  method: 'GET',
  path: `${CART_PATH}/shipping-options`,
};

export const searchCartsOperation: HttpOperation = {
  method: 'GET',
  path: CARTS_PATH,
};

export const updateCartItemOperation: HttpOperation = {
  method: 'PATCH',
  path: `${CART_ITEMS_PATH}/{cartItemId}`,
};

export const updateCartOperation: HttpOperation = {
  method: 'PATCH',
  path: CART_PATH,
};
