export enum CartIssue {
  /** The taxes depend on a field that an address lacks. */
  addressIncomplete = 'addressIncomplete',
  amountTooLarge = 'amountTooLarge',
  countryNotServed = 'countryNotServed',
  noItems = 'noItems',
  shippingAddressMissing = 'shippingAddressMissing',
  /** Only the store can correct it. */
  taxesUnknown = 'taxesUnknown',
}
