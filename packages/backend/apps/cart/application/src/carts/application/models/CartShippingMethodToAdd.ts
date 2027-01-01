import { type AddCartShippingMethodCommand } from './AddCartShippingMethodCommand.js';

export type CartShippingMethodToAdd = Omit<AddCartShippingMethodCommand, 'id'>;
