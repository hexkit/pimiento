import { type OpenCart } from './OpenCart.ts';

export interface OpenCartPage {
  carts: OpenCart[];
  hasNextPage: boolean;
  page: number;
}
