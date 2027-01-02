export interface ShippingOption {
  readonly id: string;
  readonly name: string;
  readonly priceSetId: string;
  readonly serviceZoneId: string;
  readonly shippingProfileId: string;
  /** Where it sends from. */
  readonly stockLocationId: string;
  readonly storeId: string;
}
