import { type HttpOperation } from '../../http/models/HttpOperation.js';
import {
  addCartItemOperation,
  addCartShippingMethodOperation,
  createCartOperation,
  deleteCartItemOperation,
  deleteCartShippingMethodOperation,
  searchCartShippingOptionsOperation,
  searchCartsOperation,
  updateCartItemOperation,
  updateCartOperation,
} from './cartHttpOperations.js';

export const cartHttpOperationByName: Readonly<Record<string, HttpOperation>> =
  {
    'cart creation': createCartOperation,
    'cart item addition': addCartItemOperation,
    'cart item deletion': deleteCartItemOperation,
    'cart item update': updateCartItemOperation,
    'cart search': searchCartsOperation,
    'cart shipping method addition': addCartShippingMethodOperation,
    'cart shipping method deletion': deleteCartShippingMethodOperation,
    'cart shipping option search': searchCartShippingOptionsOperation,
    'cart update': updateCartOperation,
  };
