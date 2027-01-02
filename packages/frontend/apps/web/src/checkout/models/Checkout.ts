import {
  type Cart,
  type CartAddress,
  type CartShippingOption,
} from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';

interface BaseCheckout<TSection extends string> {
  cart: Cart;
  openSection: TSection;
  storeName: string;
}

export interface AddressCheckout extends BaseCheckout<'address'> {
  /** Also when the countries of the store cannot be read, which the cart page explains. */
  canChangeCountry: boolean;
  /** From an earlier cart. Nothing is stored until the shopper sends it. */
  suggestedAddress: CartAddress | undefined;
}

export interface DeliveryCheckout extends BaseCheckout<'delivery'> {
  shippingOptionsResult: HttpApiResult<CartShippingOption[]>;
}

export type Checkout =
  | AddressCheckout
  | BaseCheckout<'items'>
  | BaseCheckout<'review'>
  | DeliveryCheckout;
