export interface ShippingOption {
  createdAt: Date;
  id: string;
  name: string;
  priceSetId: string;
  serviceZoneId: string;
  shippingProfileId: string;
  /** Where the fulfillment set of its service zone sends from. */
  stockLocationId: string;
  storeId: string;
  updatedAt: Date;
}
