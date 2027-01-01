export interface CartShippingOptionFindFilters {
  readonly cartId: string;
  readonly ids?: readonly string[] | undefined;
  /** The user of the cart. */
  readonly userId: string;
}
